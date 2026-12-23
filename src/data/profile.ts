export const profile = {
  name: 'Theo Delvas',
  email: 'theodj97@gmail.com',
  linkedin: 'https://www.linkedin.com/in/theodj97',
};

export const jobs = [
  {
    id: 'clearbank',
    company: 'Wizeline',
    client: 'ClearBank',
    role: 'backend',
    tech: ['.NET', 'C#', 'ASP.NET Core', 'Azure', 'Terraform', 'Azure DevOps', 'Service Bus', 'SQL Server', 'Cosmos DB', 'xUnit', 'Testcontainers', 'REST'],
  },
  {
    id: 'gestamp',
    company: 'TMC',
    client: 'Gestamp',
    role: 'backend',
    tech: ['.NET 6–9', 'C#', 'ASP.NET Core', 'Kafka', 'gRPC', 'REST', 'Azure', 'Azure DevOps', 'SQL', 'MongoDB', 'Redis', 'Docker', 'xUnit'],
  },
  {
    id: 'conquer',
    company: 'Conquer Crypto',
    client: null,
    role: 'developer',
    tech: ['Docker', 'Docker Compose', 'Linux', 'Nginx', 'Apache', 'React', 'Odoo', 'WordPress'],
  },
  {
    id: 'minerva',
    company: 'Minerva Holding',
    client: null,
    role: 'developer',
    tech: ['C#', 'ASP.NET Core', 'Xamarin.Forms', 'DevExtreme', 'SQL Server', 'Linux', 'Nginx', 'Apache', 'LAMP'],
  },
] as const;

export const toolbox = {
  backend: ['.NET', 'C#', 'ASP.NET Core', 'REST', 'gRPC', 'Clean Architecture', 'CQRS'],
  messaging: ['Kafka', 'Azure Service Bus', 'Outbox'],
  cloud: ['Azure', 'Terraform', 'Azure DevOps', 'Docker', 'Kubernetes', 'Linux'],
  data: ['SQL Server', 'PostgreSQL', 'Cosmos DB', 'MongoDB', 'Redis'],
  testing: ['xUnit', 'Testcontainers'],
};
