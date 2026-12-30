import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

interface QDef {
  text: string;
  options?: string[];
  answer: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  explanation: string;
  hints: [string, string, string];
}

const NET_CH8_SLIDES: NoteSection[] = [
  {
    id: 'n8-01',
    badge: 'Summary · Slide 1',
    title: 'Chapter 8: Basic System & Network Administration (Summary)',
    summary: 'Condensed from 63 slides (repetition filtered + major contradictions/gaps flagged!) — exact terminology preserved.',
    flow: {
      steps: [
        { label: 'Admin Roles & Ethics', detail: 'Sys/Net definitions, 9 sysadmin duties, 4 netadmin lifecycle phases, Tier 1–3.' },
        { label: 'NOS (Network OS)', detail: 'Multitasking/multiuser/multiprocessor, HW, 5 selection criteria, NT vs 2000.' },
        { label: 'Workgroup vs Domain', detail: 'Decentralized vs Centralized AD DS + DC, OUs, Objects, Replication, GPO, SSO.' },
        { label: 'User Accounts & Profiles', detail: 'Admin/Standard/Guest, Local/Domain, Local/Roaming/Mandatory profiles, AD attrs.' },
        { label: 'Groups & 4 Scopes', detail: 'Security vs Distribution (SID note!) + Local, Domain Local, Global & Universal.' },
      ],
    },
  },
  {
    id: 'n8-02',
    badge: 'Slides 2–5 · Core Terms',
    title: 'System, Network & Administration (Typos Fixed)',
    summary: 'Fixed Slide 2 "compromise of" → "comprises". Flagged Slide 5 omitted blanks honestly.',
    keyPoints: [
      'System: comprises users, computers (HW & SW), and network organized for a common purpose (both a single OS and cooperating networked computers).',
      'System Administration: planning, installing, and maintaining computer systems of a company.',
      'Network: two or more linked computers sharing resources (printers, software, files, electronic comms) via cables, phone lines, radio, satellites, or IR.',
      'Network Administration: art of connecting people throughout the world (design, management, troubleshooting, backup/storage, documentation, security/virus prevention, user mgmt).',
      'Ethics (Slide 5 note): two words were left blank in the source slide ("first responsibility to the greater ____ [typically good/community], then to the ____ [employer/organization]"); job is to make users’ lives manageable and empower real work.',
    ],
  },
  {
    id: 'n8-03',
    badge: 'Slides 6–7 · SysAdmin',
    title: 'Role of System Administrator, Warnings & Junior Admin',
    summary: 'Fixed Slide 7 grammar: "use less privilege" → "use a least-privilege account".',
    splitCards: [
      {
        title: '9 Core Duties (Slide 6)',
        points: [
          'Install, configure, update, maintain/debug OS & security patches.',
          'Server room power & A/C · Keep backups · Setup firewall & security policy.',
          'Add/remove/update user accounts · Document configs · Analyze system logs.',
          'Manage network storage & NFS server · Monitor CPU, net I/O, disk I/O & app health.',
        ],
      },
      {
        title: 'NB Warnings & Junior Must-Knows',
        points: [
          'Never do something you CANNOT undo.',
          'Never stop learning (technology rapidly changes).',
          'Use a least-privilege account (mistakes are less drastic).',
          'Junior Admin must know: (1) how system is configured, (2) what patches are applied, (3) what services it needs/provides.',
        ],
      },
    ],
  },
  {
    id: 'n8-04',
    badge: 'Slides 8–12 · NetAdmin',
    title: 'Network Administrator: 4 Lifecycle Phases & Support Tiers',
    summary: 'Tasks fall into 4 continuous lifecycle phases — admins are Tier 3 support personnel!',
    tables: [
      {
        headers: ['Phase', 'Core Activity'],
        rows: [
          ['1. Designing & Planning', 'Choosing network type (usually by senior network architect, not new admins).'],
          ['2. Setting Up', 'Installing HW and configuring files, DBs, hosts, routers & config servers.'],
          ['3. Maintaining (Bulk of work)', 'Ongoing: adding hosts, security, network services (DNS/email), troubleshooting.'],
          ['4. Expanding', 'Add hosts/shared SW; connect new network via router (internetwork); remote/home links; Internet access.'],
        ],
      },
    ],
    keyPoints: [
      'Support Tiers: Tier 1 (Helpdesk) → Tier 2 (Desktop/Network Technician) → Tier 3 (Network Administrator — escalated break/fix).',
    ],
  },
  {
    id: 'n8-05',
    badge: 'Slide 13 · Skills',
    title: 'How to Be a Sys/Net Admin (7 Skills)',
    summary: 'Essential foundational checklist from Slide 13:',
    keyPoints: [
      'OS basics (e.g., Unix) · Shell utilities & script programming · Install/configure OS & network tools.',
      'DNS, DHCP, Samba, Proxy servers · TCP/IP & remote traffic monitoring tools.',
      'NFS & NIS (Network Information Service DB) · System tuning and accounting.',
    ],
  },
  {
    id: 'n8-06',
    badge: 'Slides 14–19 · NOS',
    title: 'NOS (Network Operating System) Overview',
    summary: 'Distributes functions across networked computers, enabling concurrent multiuser/multitasking access to shared resources.',
    splitCards: [
      {
        title: 'Capabilities & Hardware',
        points: [
          'Multitasking (multiple tasks at once) & Multiuser (multiple active accounts simultaneously — unlike standalone PC with 1 active user).',
          'Multiprocessing: >1 processor executes tasks in parallel (higher aggregate work).',
          'Server HW: extra RAM (resident tasks) + extra disk space (shared files & virtual memory extension) justify cost for continuous operation.',
        ],
      },
      {
        title: '5 Selection Criteria & NT Note',
        points: [
          '1. Performance · 2. Management & monitoring tools · 3. Security · 4. Scalability · 5. Robustness / fault tolerance.',
          'Popular families: Windows Server, Linux (Red Hat), Novell NetWare.',
          'Windows NT 4.0 used "User Manager for Domains" (instead of Active Directory introduced in Windows 2000).',
        ],
      },
    ],
  },
  {
    id: 'net8-workgroup-domain',
    badge: 'Slides 20–33 · Interactive Visualizer',
    title: 'Workgroup (Decentralized) vs Server Domain (AD DS)',
    summary: 'Toggle to compare peer-to-peer workgroups against centralized Domain Controller architectures!',
  },
  {
    id: 'n8-08',
    badge: 'Slides 22–33 · Comparison',
    title: 'Workgroup vs Server Domain (Filtered Table)',
    summary: 'Note: Ch 8 Slide 23 cites Workgroups up to 20–40 PCs (compared with Ch 1 general P2P rule of ≤ 10).',
    tables: [
      {
        headers: ['Aspect', 'Workgroup', 'Server Domain'],
        rows: [
          ['Management', 'Decentralized; no central server / DC; each PC manages itself.', 'Centralized control via ≥1 Domain Controller (AD DS role + DNS).'],
          ['Authentication', 'Local user/password list on each PC.', 'Centralized authentication via Active Directory (AD) + SSO.'],
          ['Scale & Security', 'Small (up to 20–40 PCs); no central password/lockout/audit policy.', 'Large enterprises; Group Policies (GPO) & strong password enforcement.'],
          ['Pros / Cons', 'Simple, quick, no dedicated server · Poor scalability & control.', 'Central mgmt, SSO, scalable · Complex, costly, DC downtime blocks access.'],
        ],
      },
    ],
  },
  {
    id: 'n8-09',
    badge: 'Slides 26–28, 34–37 · DC & AD',
    title: 'Domain Controller (DC) & Active Directory (AD) Hierarchy',
    summary: 'A DC is the server managing AD — core unit is the Domain; containers are OUs; fundamental elements are Objects.',
    splitCards: [
      {
        title: '5 Key Functions of a DC',
        points: [
          '1. Authentication (verify identity).',
          '2. Authorization (ensure permissions to access files/printers/apps).',
          '3. Directory Services (store user details, groups, resources).',
          '4. Replication (sync AD changes across DCs for consistency).',
          '5. Group Policy Enforcement (GPO: passwords, SW deploy, security).',
        ],
      },
      {
        title: 'AD Structure & DNS',
        points: [
          'Domain: core AD unit sharing directory DB, security policies & auth.',
          'OUs (Organizational Units): containers organizing users & computers.',
          'Objects: fundamental elements (users, groups, computers, printers) with attributes.',
          'DNS: resolves hostnames ↔ IP addresses; DC often acts as DNS server.',
        ],
      },
    ],
  },
  {
    id: 'n8-10',
    badge: 'Slides 38–41 · User Accounts',
    title: 'Windows User Accounts: Types & Scope',
    summary: 'A user account has Username, Password, and User Group (MUST belong to ≥1 group) + capabilities, privileges & rights.',
    tables: [
      {
        headers: ['Type / Location', 'Permissions & Purpose'],
        rows: [
          ['Administrator', 'Complete control over the PC.'],
          ['Standard', 'Uses already-installed software; changes settings that do NOT affect other users.'],
          ['Guest', 'No password, temporary access only; installed SW only; CANNOT change system settings.'],
          ['Local Account', 'Stored in local Windows DB (non-domain client, local logon on domain PC, standalone server, non-domain service).'],
          ['Domain Account', 'Created and stored in the AD DS database.'],
        ],
      },
    ],
  },
  {
    id: 'n8-11',
    badge: 'Slides 42–47 · Profiles',
    title: 'User Profiles (Local, Roaming & Mandatory)',
    summary: 'Collection of personal data, desktop/app settings, printer & network connections (stored in Documents and Settings folder on legacy Windows).',
    tables: [
      {
        headers: ['Profile Type', 'Where Stored & Behavior'],
        rows: [
          ['Local User Profile', 'Stored on local hard disk; created at first logon by copying Default User profile. Changes stay specific to that PC.'],
          ['Roaming User Profile', 'Stored on network server; retrieved at logon & copied back at logoff. Uniform desktop across all domain PCs — consumes large network bandwidth!'],
          ['Mandatory User Profile', 'Special roaming profile enforcing fixed settings. ONLY admins can edit; user changes are LOST at logoff.'],
        ],
      },
    ],
  },
  {
    id: 'n8-12',
    badge: 'Slides 48–51 · AD Creation',
    title: 'Creating AD DS User Accounts (4 Tools)',
    summary: 'A user logon name must be UNIQUE within the domain and forest. Attributes are defined in the AD DS schema.',
    keyPoints: [
      '4 ways to create a user object in AD DS:',
      '1. Active Directory Users and Computers (ADUC).',
      '2. Active Directory Administrative Center (ADAC).',
      '3. Windows PowerShell.',
      '4. The dsadd command-line tool.',
    ],
  },
  {
    id: 'n8-13',
    badge: 'Slides 52–54 · Attributes',
    title: 'AD User Attribute Categories',
    summary: 'Key property tabs in Active Directory Administrative Center:',
    tables: [
      {
        headers: ['Attribute Category', 'What It Controls'],
        rows: [
          ['Account', 'First/middle/last/full name & logon names (UPN, SamAccountName).'],
          ['Log on hours', 'Weekly calendar defining permitted vs denied domain logon hours.'],
          ['Log on to', 'Restricts which specific computers a user may log on from.'],
          ['Account expires', 'Temporary accounts — disabled automatically after expiration until admin reconfigures.'],
          ['Password & Delegation', 'Must change at next logon · Never expires · Cannot change · Trusted for delegation (service impersonation).'],
          ['Organization / Member of', 'Display name, office, email, phone, manager, dept · Group memberships.'],
        ],
      },
    ],
  },
  {
    id: 'n8-14',
    badge: 'Slides 55–57 · Group Types',
    title: 'Group Types: Security vs Distribution (Contradiction Flagged!)',
    summary: 'Default group type is SECURITY. Both types can be converted to the other.',
    tables: [
      {
        headers: ['Group Type', 'groupType Attr', 'Purpose & Key Note'],
        rows: [
          ['Security Group', '0x80000002 (ACCOUNT_GROUP | SECURITY_ENABLED)', 'Security-enabled with SID; assigns permissions to resources & can also be used for email.'],
          ['Distribution Group', '0x2 (ACCOUNT_GROUP)', 'NOT security-enabled; used ONLY by email apps (cannot receive resource permissions).'],
        ],
      },
    ],
    keyPoints: [
      'SOURCE CONTRADICTION FLAGGED: Slide 56 text states distribution groups "have security identifiers (SIDs)", while Slide 57’s diagram says "(no SID)". In real Windows AD DS, distribution groups DO have a SID — they simply lack the SECURITY_ENABLED flag so cannot be granted permissions.',
    ],
  },
  {
    id: 'n8-15',
    badge: 'Slides 58–63 · Group Scopes',
    title: '4 Group Scopes Summary (Slide 63 Table)',
    summary: 'Scope determines BOTH where a group can be assigned permissions AND who can be a member.',
    tables: [
      {
        headers: ['Scope', 'Allowed Members', 'Can Receive Permissions On', 'Convertible To'],
        rows: [
          ['Local', 'Users/computers/global/universal from any domain in forest; domain-local from same; local users.', 'Local computer resources ONLY.', 'N/A'],
          ['Domain Local', 'Users/computers/global/universal from any domain in forest; domain-local from same domain.', 'Local domain resources ONLY.', 'Universal (if no nested domain-local).'],
          ['Global', 'Users, computers & global groups from the LOCAL (same) domain ONLY.', 'ANY domain resource in the forest.', 'Universal (if not member of another global).'],
          ['Universal (Global Catalog)', 'Users, computers, global & universal groups from ANY domain in the forest.', 'ANY domain resource in the forest.', 'Domain local, or Global (if no nested universal).'],
        ],
      },
    ],
  },
];

const CH8_MCQS: QDef[] = [
  { text: 'How does Slide 2 define System Administration?', options: ['Writing browser HTML only', 'Planning, installing, and maintaining computer systems of one company', 'Manufacturing silicon chips', 'Replacing all cables with Wi-Fi'], answer: 'B', difficulty: 'EASY', explanation: 'System administration is planning, installing, and maintaining computer systems of one company.', hints: ['Slide 2.', 'Three -ing verbs.', 'Planning, installing, and maintaining.'] },
  { text: 'Which of the following is one of the NB warnings given to system administrators on Slide 7?', options: ['Always run as root/admin for convenience', 'Never do something you cannot undo; use a least-privilege account', 'Disable backups to save disk space', 'Stop learning after graduation'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 7 warns: never do something you cannot undo, never stop learning, and use a least-privilege account.', hints: ['Undo + least privilege.', 'Mistakes are less drastic.', 'Never do what you can’t undo; least-privilege.'] },
  { text: 'Which phase of a Network Administrator’s lifecycle represents the bulk of ongoing responsibilities (adding hosts, security, DNS/email, troubleshooting)?', options: ['Designing the network', 'Setting up the network', 'Maintaining the network', 'Retiring the network'], answer: 'C', difficulty: 'MEDIUM', explanation: 'Slide 10 states Phase 3 (Maintaining the Network) consists of ongoing tasks that typically form the bulk of responsibilities.', hints: ['Phase 3 of 4.', 'Day-to-day ongoing tasks.', 'Maintaining the network.'] },
  { text: 'What support tier are Network Administrators considered in Slide 12?', options: ['Tier 1 (Helpdesk)', 'Tier 2 (Desktop technician)', 'Tier 3 (Escalated break/fix)', 'Tier 0 (End user)'], answer: 'C', difficulty: 'EASY', explanation: 'Tier 1 = Helpdesk; Tier 2 = Desktop/network technician; Tier 3 = Network Administrators.', hints: ['Highest escalation level.', 'Above Tier 1 & Tier 2.', 'Tier 3.'] },
  { text: 'What is a multiprocessing NOS system?', options: ['A system with only 1 CPU and 1 user', 'A system equipped with more than one processor executing tasks in parallel', 'A printer attached to two PCs', 'A hub without power'], answer: 'B', difficulty: 'EASY', explanation: 'Multiprocessing systems assign tasks to multiple processors in parallel, greatly enhancing aggregate work.', hints: ['Multi-processor.', 'Parallel execution.', 'More than one processor.'] },
  { text: 'Which of the following is NOT one of the 5 main features to consider when choosing a NOS (Slide 18)?', options: ['Performance', 'Security', 'Scalability', 'Cable color'], answer: 'D', difficulty: 'EASY', explanation: 'The 5 criteria are Performance, Management & monitoring tools, Security, Scalability, and Robustness/fault tolerance.', hints: ['Hardware aesthetics aren’t criteria.', 'Slide 18.', 'Cable color.'] },
  { text: 'Instead of Active Directory, which administrative tool did Windows NT 4.0 provide for domains?', options: ['ADAC', 'User Manager for Domains', 'Windows PowerShell', 'dsadd'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 21: Windows NT 4.0 used User Manager for Domains, accessed from the domain controller.', hints: ['Pre-Windows 2000 tool.', 'Starts with User Manager.', 'User Manager for Domains.'] },
  { text: 'What is the ideal maximum network size for a Workgroup according to Chapter 8 Slide 23?', options: ['Up to 2 computers', 'Up to 20–40 computers', 'Up to 500 computers', 'Tens of thousands'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 23 notes workgroups are ideal for small networks up to 20–40 computers (compare Ch 1 P2P general ≤10 rule).', hints: ['Small office range.', 'Between 20 and 40.', 'Up to 20–40 computers.'] },
  { text: 'Which advantage allows domain users to access multiple resources using ONE set of credentials?', options: ['Group Policy', 'Single Sign-On (SSO)', 'Local accounts', 'Replication'], answer: 'B', difficulty: 'EASY', explanation: 'Single Sign-On (SSO) lets domain users authenticate once and access multiple authorized resources.', hints: ['Acronym S-S-O.', 'One login for many resources.', 'Single Sign-On (SSO).'] },
  { text: 'Which DC function copies AD changes (e.g., new accounts, password changes) to other DCs for data consistency?', options: ['Authorization', 'Authentication', 'Replication', 'DNS lookup'], answer: 'C', difficulty: 'EASY', explanation: 'Replication synchronizes Active Directory database changes across all Domain Controllers.', hints: ['Duplicating/syncing DB changes.', 'Starts with R.', 'Replication.'] },
  { text: 'In Active Directory, what are containers used to organize objects like user accounts and computers inside a domain?', options: ['Workgroups', 'Organizational Units (OUs)', 'Mandatory profiles', 'SIDs'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 37: OUs are containers used to organize objects within a domain.', hints: ['Acronym O-U.', 'Starts with Organizational.', 'Organizational Units (OUs).'] },
  { text: 'Which Windows account type has NO password, offers temporary access, and CANNOT change system settings?', options: ['Administrator', 'Standard', 'Guest', 'Domain Admin'], answer: 'C', difficulty: 'EASY', explanation: 'Guest accounts have no password, provide temporary access to installed software only, and cannot alter system settings.', hints: ['For visitors.', 'Starts with G.', 'Guest.'] },
  { text: 'Where is a Roaming user profile stored, and what is its major network drawback?', options: ['Local hard disk; zero bandwidth', 'Network server; consumes large amounts of network bandwidth', 'BIOS ROM; deletes itself on startup', 'USB drive; cannot be copied'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Roaming profiles sync from/to a network server at logon/logoff, consuming large amounts of network bandwidth.', hints: ['Travels with user across PCs.', 'Network load issue.', 'Network server; large bandwidth.'] },
  { text: 'What happens to desktop setting changes made by a user with a MANDATORY user profile?', options: ['Saved permanently on the server', 'Lost when the user logs off (only admins can modify it)', 'Copied to every other user', 'Converted into a local account'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 47: only system admins can edit mandatory profiles; user changes are lost at logoff.', hints: ['Read-only for users.', 'Resets on logoff.', 'Lost when user logs off.'] },
  { text: 'Which command-line tool listed on Slide 51 can create a user object in AD DS?', options: ['ping', 'dsadd', 'ipconfig', 'netstat'], answer: 'B', difficulty: 'MEDIUM', explanation: 'The 4 methods listed are ADUC, ADAC, Windows PowerShell, and the dsadd command-line tool.', hints: ['Directory Service ADD.', '5 letters starting with ds.', 'dsadd.'] },
  { text: 'Which AD user attribute lets you restrict a user to logging on only from specific named computers?', options: ['Log on hours', 'Log on to', 'Account expires', 'Organization'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 53: "Log on to" specifies a list of allowed computer names; "Log on hours" controls allowed times.', hints: ['Computers, not clock hours.', 'Log on __.', 'Log on to.'] },
  { text: 'What is the DEFAULT group type in Windows Server 2012 AD DS (Slide 57)?', options: ['Distribution', 'Security', 'Universal', 'Guest'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 57 notes: "Note: The default group type is security."', hints: ['Can assign resource permissions.', 'Starts with S.', 'Security.'] },
  { text: 'Which AD groupType hex attribute value identifies a SECURITY group?', options: ['0x2', '0x80000002', '0xFF', '0x00'], answer: 'B', difficulty: 'HARD', explanation: 'Distribution = 0x2 (ACCOUNT_GROUP); Security = 0x80000002 (ACCOUNT_GROUP | SECURITY_ENABLED).', hints: ['Sets the high SECURITY_ENABLED bit.', 'Starts with 0x8.', '0x80000002.'] },
  { text: 'Which group scope can contain members ONLY from the LOCAL domain, yet be assigned permissions ANYWHERE in the forest?', options: ['Local', 'Domain Local', 'Global', 'Universal'], answer: 'C', difficulty: 'HARD', explanation: 'Slide 61/63: Global groups consolidate same-domain users and receive permissions anywhere in the forest.', hints: ['Remember AGLP: Accounts → Global → Domain Local → Permissions.', 'Same-domain members, forest-wide permissions.', 'Global.'] },
  { text: 'Where are properties of Universal groups propagated so they are available across an entire enterprise multidomain network?', options: ['Local SAM database', 'Global Catalog', 'BIOS cache', 'DHCP scope'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 62: Universal group properties are propagated to the Global Catalog on DCs hosting the global catalog role.', hints: ['Two words starting with G.', 'Enterprise-wide directory copy.', 'Global Catalog.'] },
];

const CH8_BLANKS: QDef[] = [
  { text: 'In system administration, the word __________ refers to both a single OS and the set of computers cooperating in a network.', answer: 'system|System', explanation: 'Slide 2 definition of system.', hints: ['6 letters.', 'Starts with S.', 'system.'] },
  { text: 'A junior system admin must know configuration, applied __________, and what services the system provides.', answer: 'patches|Patches|patch', explanation: 'Slide 7: 3 things every junior admin must know.', hints: ['Security updates.', 'Starts with P.', 'patches.'] },
  { text: 'In Active Directory, __________ ensures user identity, while __________ ensures permission to access resources.', answer: 'authentication, authorization|Authentication, Authorization|authentication / authorization', explanation: 'Authentication = who you are; Authorization = what you may access.', hints: ['Two A-words.', 'Identity then permissions.', 'authentication, authorization.'] },
  { text: 'GPO stands for Group __________ Object.', answer: 'Policy|policy', explanation: 'Used by Domain Controllers to enforce password, software, and security settings.', hints: ['P in GPO.', 'Rules/settings.', 'Policy.'] },
  { text: 'In a domain-based network, __________ resolves hostnames and IP addresses of domain resources.', answer: 'DNS|Domain Name System', explanation: 'DCs often act as DNS servers to support domain operation.', hints: ['3 letters.', 'Name resolution.', 'DNS.'] },
  { text: 'Every Windows user account must be a member of at least __________ user group.', answer: 'one|1', explanation: 'Slide 38 explicitly emphasizes membership in at least one group.', hints: ['Single digit.', 'Minimum number.', 'one.'] },
  { text: 'A user logon name must be unique within both the domain and the __________.', answer: 'forest|Forest', explanation: 'Slide 50 rule for AD DS account uniqueness.', hints: ['Collection of domains.', 'Trees make a ____.', 'forest.'] },
  { text: 'AD DS __________ groups are NOT security-enabled and are used mainly by email applications.', answer: 'distribution|Distribution', explanation: 'Distribution groups have groupType 0x2 and cannot be assigned permissions.', hints: ['Opposite of security group.', 'Starts with D.', 'distribution.'] },
  { text: 'The __________ group scope exists on standalone servers or workstations and assigns permissions on local computer resources only.', answer: 'Local|local', explanation: 'Slide 58: Local vs Domain Local vs Global vs Universal.', hints: ['One word.', 'Not domain local.', 'Local.'] },
  { text: 'A __________ group combines characteristics of both Domain Local and Global groups for multidomain networks.', answer: 'Universal|universal', explanation: 'Members & permissions anywhere in the forest; replicated to Global Catalog.', hints: ['Widest scope.', 'Starts with U.', 'Universal.'] },
];

async function seedQuestions(userId: string, courseId: string, chapterId: string, tag: string, mcqs: QDef[], blanks: QDef[]) {
  await prisma.question.deleteMany({ where: { chapterId, tags: { has: tag } } });
  const labels = ['A', 'B', 'C', 'D'];
  for (const q of mcqs) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.MCQ,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch8'],
        options: { create: (q.options || []).map((text, i) => ({ label: labels[i], text, isCorrect: labels[i] === q.answer, orderIndex: i })) },
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  for (const q of blanks) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.FILL_BLANK,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch8'],
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH8_MCQS.length !== 20 || CH8_BLANKS.length !== 10) throw new Error(`Expected 20/10, got ${CH8_MCQS.length}/${CH8_BLANKS.length}`);
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 8: Basic System and Network Administration Concepts';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Summarized from 63 slides (repetition filtered): Admin Roles, NOS, Workgroup vs Domain, DC/AD, User Accounts/Profiles, Group Types & Scopes.',
        orderIndex: 8,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 8 · Basic System & Network Administration (Summary)',
      subtitle: `${NET_CH8_SLIDES.length} summarized slides · repetition filtered + contradictions flagged`,
      estimatedMin: 25,
      sectionsJson: NET_CH8_SLIDES as never,
    },
    update: {
      title: 'Chapter 8 · Basic System & Network Administration (Summary)',
      subtitle: `${NET_CH8_SLIDES.length} summarized slides · repetition filtered + contradictions flagged`,
      estimatedMin: 25,
      sectionsJson: NET_CH8_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH8_SLIDES.length} slides`);
  await seedQuestions(user.id, net.id, ch.id, 'net-ch8', CH8_MCQS, CH8_BLANKS);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
