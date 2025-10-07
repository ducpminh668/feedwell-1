import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from './entities/team.entity';
import { TeamMember } from './entities/team-member.entity';
import { User } from '../users/entities/user.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { JoinTeamDto } from './dto/join-team.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private teamsRepository: Repository<Team>,
    @InjectRepository(TeamMember)
    private teamMembersRepository: Repository<TeamMember>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createTeamDto: CreateTeamDto, userId: string): Promise<Team> {
    const team = this.teamsRepository.create({
      ...createTeamDto,
      code: this.generateTeamCode(),
      createdById: userId,
    });

    const savedTeam = await this.teamsRepository.save(team);

    // Add creator as admin member
    await this.addMember(savedTeam.id, userId, 'admin');

    return savedTeam;
  }

  async findAll(userId: string): Promise<Team[]> {
    // First, find all teams where the user is a member
    const userTeams = await this.teamsRepository
      .createQueryBuilder('team')
      .innerJoin('team.members', 'userMember')
      .where('userMember.userId = :userId', { userId })
      .andWhere('userMember.isActive = :isActive', { isActive: true })
      .getMany();

    // Then, load all members for those teams
    const teamIds = userTeams.map(team => team.id);
    if (teamIds.length === 0) {
      return [];
    }

    return this.teamsRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.members', 'member')
      .leftJoinAndSelect('member.user', 'user')
      .where('team.id IN (:...teamIds)', { teamIds })
      .andWhere('member.isActive = :isActive', { isActive: true })
      .getMany();
  }

  async findOne(id: string, userId: string): Promise<Team> {
    const team = await this.teamsRepository
      .createQueryBuilder('team')
      .leftJoinAndSelect('team.members', 'member')
      .leftJoinAndSelect('member.user', 'user')
      .where('team.id = :id', { id })
      .getOne();

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if user is a member
    const isMember = team.members.some(member => member.userId === userId && member.isActive);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this team');
    }

    return team;
  }

  async joinTeam(joinTeamDto: JoinTeamDto, userId: string): Promise<Team> {
    const team = await this.teamsRepository.findOne({
      where: { code: joinTeamDto.code, isActive: true },
    });

    if (!team) {
      throw new NotFoundException('Team not found or inactive');
    }

    // Check if user is already a member
    const existingMember = await this.teamMembersRepository.findOne({
      where: { teamId: team.id, userId },
    });

    if (existingMember) {
      if (existingMember.isActive) {
        throw new ConflictException('You are already a member of this team');
      } else {
        // Reactivate membership
        existingMember.isActive = true;
        await this.teamMembersRepository.save(existingMember);
        return team;
      }
    }

    await this.addMember(team.id, userId, 'member');
    return team;
  }

  async addMember(teamId: string, userId: string, role: string = 'member'): Promise<TeamMember> {
    const teamMember = this.teamMembersRepository.create({
      teamId,
      userId,
      role,
    });

    return this.teamMembersRepository.save(teamMember);
  }

  async addMemberByEmail(teamId: string, addMemberDto: AddMemberDto, requesterId: string): Promise<TeamMember> {
    // Check if requester is admin
    const requesterMembership = await this.teamMembersRepository.findOne({
      where: { teamId, userId: requesterId, role: 'admin', isActive: true },
    });

    if (!requesterMembership) {
      throw new ForbiddenException('Only team admins can add members');
    }

    const user = await this.usersRepository.findOne({
      where: { email: addMemberDto.email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user is already a member
    const existingMember = await this.teamMembersRepository.findOne({
      where: { teamId, userId: user.id },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member of this team');
    }

    return this.addMember(teamId, user.id, 'member');
  }

  async removeMember(teamId: string, memberId: string, requesterId: string): Promise<void> {
    // Check if requester is admin
    const requesterMembership = await this.teamMembersRepository.findOne({
      where: { teamId, userId: requesterId, role: 'admin', isActive: true },
    });

    if (!requesterMembership) {
      throw new ForbiddenException('Only team admins can remove members');
    }

    const member = await this.teamMembersRepository.findOne({
      where: { teamId, userId: memberId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    member.isActive = false;
    await this.teamMembersRepository.save(member);
  }

  private generateTeamCode(): string {
    return uuidv4().substring(0, 8).toUpperCase();
  }
}
