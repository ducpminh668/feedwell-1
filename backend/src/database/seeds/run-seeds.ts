import { AppDataSource } from '../data-source';
import { User } from '../../users/entities/user.entity';
import { Team } from '../../teams/entities/team.entity';
import { TeamMember } from '../../teams/entities/team-member.entity';
import { Todo, TodoStatus, TodoPriority } from '../../todos/entities/todo.entity';
import * as bcrypt from 'bcrypt';

async function runSeeds() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    // Create users
    const adminUser = new User();
    adminUser.email = 'admin@feedwell.com';
    adminUser.password = await bcrypt.hash('admin123', 10);
    adminUser.firstName = 'Admin';
    adminUser.lastName = 'User';
    adminUser.isActive = true;
    await AppDataSource.manager.save(adminUser);

    const regularUser = new User();
    regularUser.email = 'user@feedwell.com';
    regularUser.password = await bcrypt.hash('user123', 10);
    regularUser.firstName = 'John';
    regularUser.lastName = 'Doe';
    regularUser.isActive = true;
    await AppDataSource.manager.save(regularUser);

    const teamLead = new User();
    teamLead.email = 'lead@feedwell.com';
    teamLead.password = await bcrypt.hash('lead123', 10);
    teamLead.firstName = 'Jane';
    teamLead.lastName = 'Smith';
    teamLead.isActive = true;
    await AppDataSource.manager.save(teamLead);

    // Create teams
    const devTeam = new Team();
    devTeam.name = 'Development Team';
    devTeam.description = 'Main development team for the project';
    devTeam.code = 'DEV2024';
    devTeam.createdById = adminUser.id;
    devTeam.isActive = true;
    await AppDataSource.manager.save(devTeam);

    const designTeam = new Team();
    designTeam.name = 'Design Team';
    designTeam.description = 'UI/UX design team';
    designTeam.code = 'DESIGN2024';
    designTeam.createdById = teamLead.id;
    designTeam.isActive = true;
    await AppDataSource.manager.save(designTeam);

    // Create team memberships
    const adminMembership = new TeamMember();
    adminMembership.teamId = devTeam.id;
    adminMembership.userId = adminUser.id;
    adminMembership.role = 'admin';
    adminMembership.isActive = true;
    await AppDataSource.manager.save(adminMembership);

    const userMembership = new TeamMember();
    userMembership.teamId = devTeam.id;
    userMembership.userId = regularUser.id;
    userMembership.role = 'member';
    userMembership.isActive = true;
    await AppDataSource.manager.save(userMembership);

    const leadMembership = new TeamMember();
    leadMembership.teamId = devTeam.id;
    leadMembership.userId = teamLead.id;
    leadMembership.role = 'admin';
    leadMembership.isActive = true;
    await AppDataSource.manager.save(leadMembership);

    const designMembership = new TeamMember();
    designMembership.teamId = designTeam.id;
    designMembership.userId = teamLead.id;
    designMembership.role = 'admin';
    designMembership.isActive = true;
    await AppDataSource.manager.save(designMembership);

    // Create sample todos
    const todo1 = new Todo();
    todo1.title = 'Implement user authentication';
    todo1.description = 'Set up JWT-based authentication system with login and registration';
    todo1.status = TodoStatus.IN_PROGRESS;
    todo1.priority = TodoPriority.HIGH;
    todo1.dueDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days from now
    todo1.assigneeId = regularUser.id;
    todo1.createdById = adminUser.id;
    todo1.teamId = devTeam.id;
    await AppDataSource.manager.save(todo1);

    const todo2 = new Todo();
    todo2.title = 'Design user interface';
    todo2.description = 'Create wireframes and mockups for the main dashboard';
    todo2.status = TodoStatus.TODO;
    todo2.priority = TodoPriority.MEDIUM;
    todo2.dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    todo2.assigneeId = teamLead.id;
    todo2.createdById = adminUser.id;
    todo2.teamId = designTeam.id;
    await AppDataSource.manager.save(todo2);

    const todo3 = new Todo();
    todo3.title = 'Set up database schema';
    todo3.description = 'Create all necessary database tables and relationships';
    todo3.status = TodoStatus.DONE;
    todo3.priority = TodoPriority.HIGH;
    todo3.dueDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
    todo3.assigneeId = adminUser.id;
    todo3.createdById = adminUser.id;
    todo3.teamId = devTeam.id;
    await AppDataSource.manager.save(todo3);

    const todo4 = new Todo();
    todo4.title = 'Write API documentation';
    todo4.description = 'Document all API endpoints with examples';
    todo4.status = TodoStatus.TODO;
    todo4.priority = TodoPriority.LOW;
    todo4.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days from now
    todo4.createdById = adminUser.id;
    todo4.teamId = devTeam.id;
    await AppDataSource.manager.save(todo4);

    const todo5 = new Todo();
    todo5.title = 'Implement real-time notifications';
    todo5.description = 'Add WebSocket support for live updates';
    todo5.status = TodoStatus.IN_PROGRESS;
    todo5.priority = TodoPriority.HIGH;
    todo5.dueDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5 days from now
    todo5.assigneeId = regularUser.id;
    todo5.createdById = teamLead.id;
    todo5.teamId = devTeam.id;
    await AppDataSource.manager.save(todo5);

    console.log('Seed data created successfully!');
    console.log('Demo users:');
    console.log('- admin@feedwell.com / admin123');
    console.log('- user@feedwell.com / user123');
    console.log('- lead@feedwell.com / lead123');
    console.log('Team codes:');
    console.log('- DEV2024 (Development Team)');
    console.log('- DESIGN2024 (Design Team)');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

runSeeds();
