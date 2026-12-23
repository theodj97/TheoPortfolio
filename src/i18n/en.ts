export const en = {
  meta: {
    title: 'Theo Delvas, senior backend engineer who works with agents',
    description:
      'Portfolio of Theo Delvas, senior .NET backend engineer and architect: event-driven systems on Azure and a disciplined way of working with AI agents.',
  },
  a11y: {
    skip: 'Skip to content',
    language: 'Language',
    nav: 'Main',
  },
  nav: {
    role: 'Senior backend engineer, architect',
    agents: 'Agents',
    experience: 'Experience',
    contact: 'Contact',
  },
  hero: {
    lines: ['Senior', 'Backend', 'Engineer'],
    left: ['Albacete, Spain', 'Working in Spanish, French and English'],
    right: ['Now at Wizeline, for ClearBank', 'Before that at TMC, for Gestamp'],
    lead: 'This yellow thing is a message. Scroll and follow it, from a Linux server in 2021 to the agents I design today.',
    hint: 'Click it. It likes that.',
  },
  start: {
    lines: ['It started', 'on a Linux', 'server'],
    jobs: [
      {
        company: 'Minerva Holding',
        when: 'April 2021 to March 2022',
        text: 'Business apps in C#, ASP.NET Core and Xamarin.Forms over SQL Server. I also ran the Linux servers behind them, with Nginx and Apache.',
      },
      {
        company: 'Conquer Crypto',
        when: 'October 2021 to September 2022',
        text: 'Web apps and internal tools in React, WordPress and Odoo. I packed them into Docker containers, so every environment behaved the same.',
      },
    ],
  },
  talk: {
    lines: ['Then systems', 'began to talk'],
    beats: [
      {
        company: 'TMC, for Gestamp',
        when: 'February 2023 to March 2026',
        text: 'Three years of .NET services talking over Kafka, gRPC and REST. Clean Architecture on the inside, integration tests with Testcontainers all around.',
      },
      {
        company: 'Wizeline, for ClearBank',
        when: 'March 2026 to today',
        text: 'Asynchronous flows over Azure Service Bus with the Outbox pattern: a message only leaves once its data is committed. Load-tested, and provisioned with Terraform.',
      },
    ],
    outbox: 'Outbox',
  },
  prompt: {
    lines: ['One day, the', 'message was', 'a prompt'],
    caption: 'A real prompt from the test set I wrote for my own skill.',
    statement:
      'I spent years making services trust each other’s messages. An agent is one more service that reads them, so it needs the same things: contracts, limits and tests.',
  },
  method: {
    lines: ['How I work', 'with agents'],
    text: 'I use Claude Code and the opencode CLI. The model matters, but what surrounds it matters more. These are the six pieces I put around it, with excerpts from my own repositories.',
  },
  sheets: {
    rules: {
      word: 'Rules',
      title: 'Ten things that are not up for debate',
      text: 'My API template opens with an AGENTS.md. It is short on purpose: only what the agent must never break. The detail lives in the skill.',
    },
    skills: {
      word: 'Skills',
      title: 'The unwritten rules, written down',
      text: 'I wrote clean-webapi, a skill that teaches an agent where each type belongs, what to call it and which test proves it. One feature, one folder in every layer.',
    },
    limits: {
      word: 'Limits',
      title: 'It proposes the commit. I make it.',
      text: 'In my opencode configuration the agent can read git, but it can’t add, commit or push. CI files are off limits too.',
    },
    review: {
      word: 'Review',
      title: 'A second agent that can’t touch anything',
      text: 'The reviewer reads the change against a checklist and cites file and line. It has no permission to edit or run commands, so all it can do is point.',
    },
    gates: {
      word: 'Gates',
      title: 'Done means every gate is green',
      text: 'One command, /verify, runs them all and reports what really happened. The agent can’t call a command passed unless it ran and exited 0.',
      note: 'Results recorded on 3 November 2026.',
      results: ['0 warnings', '0 warnings', '324 passed', 'Passed', '98.1% of lines'],
    },
    evals: {
      word: 'Evals',
      title: 'I test the skill the way I test code',
      text: 'Six prompts, sixty expectations, each run by hand in a fresh session. When one fails I fix the skill, never the expectation.',
      items: [
        'Add a feature',
        'Prove a duplicate returns 409',
        'Add a column',
        'Add a role',
        'Review a broken tree',
        'Remove the sample',
      ],
      unit: 'expectations',
    },
  },
  discipline: {
    lines: ['New tools,', 'same discipline'],
    service: 'For a service',
    agent: 'For an agent',
    rows: [
      ['API contract', 'Skill'],
      ['Access policy', 'Permissions'],
      ['Code review', 'Read-only subagent'],
      ['CI pipeline', '/verify'],
      ['Integration tests', 'Evals'],
    ],
    closing: 'I adapted to the new tools by bringing my engineering habits with me.',
  },
  experience: {
    lines: ['Experience'],
    role: { backend: 'Back-end software engineer', developer: 'Software developer' },
    jobs: {
      clearbank: {
        when: 'March 2026 to today',
        points: [
          'ASP.NET Core services built on Clean Architecture, CQRS and SOLID.',
          'Asynchronous workflows with the Outbox pattern, validated with load tests.',
          'Legacy components refactored, with wider coverage in xUnit and Testcontainers.',
          'Infrastructure in Terraform and delivery through Azure DevOps.',
        ],
      },
      gestamp: {
        when: 'February 2023 to March 2026',
        points: [
          'Backend services, REST APIs and gRPC endpoints on .NET 6 to 9.',
          'Event-driven integrations with Apache Kafka, and legacy code refactored.',
          'Azure DevOps pipelines, and cloud resources on Azure VMs and Key Vault.',
          'Complex integration flows covered with xUnit and Testcontainers.',
        ],
      },
      conquer: {
        when: 'October 2021 to September 2022',
        points: [
          'Web applications and internal software in React, WordPress and Odoo.',
          'Linux servers configured and maintained with Nginx and Apache.',
          'Applications and development environments containerised with Docker Compose.',
        ],
      },
      minerva: {
        when: 'April 2021 to March 2022',
        points: [
          'Business and web applications in C#, ASP.NET Core, Xamarin.Forms and DevExtreme.',
          'Linux servers and web hosting with Nginx, Apache and LAMP.',
          'Database-backed software on SQL Server.',
        ],
      },
    },
    toolbox: 'Toolbox',
    groups: {
      agents: 'Agents',
      backend: 'Backend',
      messaging: 'Messaging',
      cloud: 'Cloud and delivery',
      data: 'Data',
      testing: 'Testing',
      education: 'Education',
      languages: 'Languages',
    },
    agentTools: [
      'Claude Code',
      'opencode CLI',
      'Agent skills',
      'Subagents',
      'MCP servers',
      'Permissions',
      'Evals',
    ],
    loadTesting: 'Load testing',
    education: ['Advanced Diploma in Multiplatform Application Development, IES Leonardo Da Vinci, 2018 to 2020'],
    languages: ['Spanish, native', 'French, native', 'English, professional'],
  },
  contact: {
    lines: ['Send me', 'a message'],
    text: 'If your team is working out how to build with agents, let’s talk.',
    poke: 'Poke the message',
    replies: [
      'Delivered. No retries needed.',
      'Exactly once, I promise.',
      'I tried to push to main. Denied.',
      'Spanish, French or English. Your call.',
      'Theo’s inbox is one click away.',
    ],
    email: 'Email',
  },
};

export type Dictionary = typeof en;
