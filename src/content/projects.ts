import "server-only";
import type { Project } from "./types";
import { profile } from "./profile";
import { unverified } from "./verification";
import { projectActivity } from "./project-activity";
import { prismGuardScreenshots } from "./project-screenshots";

const github = profile.github;

export const projects = [
  {
    publication: "published",
    slug: "prism-guard",
    title: "PRISM-GUARD",
    category: "Web & mobile · Team capstone",
    context: "Collaborative academic capstone",
    status: "Completed",
    summary:
      "Connecting agency administration, client operations, and guard-facing workflows across web and mobile.",
    role: "Project manager, database administrator, and lead developer / backend developer.",
    technologies: ["React", "React Native", "Expo", "Express", "Supabase"],
    overview:
      "PRISM-GUARD is a completed collaborative academic capstone for security-agency operations. The project connects an administrative web application, client-facing workflows, and a mobile experience for guards. I served as project manager, database administrator, and lead developer with a focus on backend development.",
    contributions: [
      "Contributed HRIS payroll tables, filters, breakdown views, and export helpers through merged PR #76.",
      "Built guard-facing earnings screens and connected service and formatting helpers through merged mobile PR #27.",
      "Added authorized representative and business information fields to client management forms and details.",
      "Enforced deployment permissions across client and employee setup workflows.",
      "Added selfie evidence to mobile attendance contests and its corresponding HRIS review view.",
      "Contributed guard document uploads and document audit details in the mobile profile.",
    ],
    features: [
      "HRIS payroll review and breakdown interfaces",
      "Guard-facing mobile earnings workflows",
      "Client and employee management workflows",
      "Permission-aware guard deployment",
      "Mobile attendance contest evidence",
      "Guard profile document submission",
    ],
    challenge: {
      title: "Keeping connected workflows consistent",
      description:
        "Attendance evidence needs to make sense on both sides of the workflow: the guard submitting it on mobile and the administrator reviewing it on the web. My changes connect those submission and review surfaces while preserving their different responsibilities.",
    },
    links: [
      {
        label: "Web app (login required)",
        href: "https://prism-guard.vercel.app/",
      },
      { label: "Promotional site", href: "https://psiai.vercel.app/" },
      { label: "Web repository", href: `${github}/prism-guard-web` },
      { label: "Mobile repository", href: `${github}/prism-guard-mobile` },
      { label: "Promotional repository", href: `${github}/prism-guard-promo` },
      {
        label: "My web commits",
        href: `${github}/prism-guard-web/commits/master/?author=PhonsekalLaure`,
      },
      {
        label: "My mobile commits",
        href: `${github}/prism-guard-mobile/commits/master/?author=PhonsekalLaure`,
      },
    ],
    visual: "prism",
    activity: projectActivity.prismGuard,
    diagram: {
      label: "Connected workflows",
      title: "One workflow. Both sides.",
      nodes: ["Guard mobile app", "Application API", "Agency web app"],
      caption: "A simplified workflow diagram, not an application screenshot.",
    },
    screenshots: prismGuardScreenshots,
    preview: {
      title: "Promotional website",
      url: "https://psiai.vercel.app/",
      description:
        "Explore the public promotional website. The PRISM-GUARD operations app is separate and requires an account.",
    },
    evidence: {
      verifiedOn: "2026-10-30",
      note: "The owner confirmed project completion and their roles as project manager, database administrator, and lead developer / backend developer on 2026-10-30. Reviewed public repository manifests, live authored commit diffs, and merged web PR #76, mobile PR #27, and promotional PR #7 using authenticated GitHub CLI. Public repository homepage URLs resolve to the listed web and promotional pages; this is URL availability, not full end-to-end deployment verification. Team ownership remains explicit.",
      references: [
        "prism-guard-web: 1bb8380, 52b89aa, b173324",
        "prism-guard-mobile: 305c07e, 2c0590b, fce11fc",
        "Web, mobile, and API package manifests",
        "prism-guard-web PR #76; prism-guard-mobile PR #27; prism-guard-promo PR #7",
      ],
    },
  },
  {
    publication: "published",
    slug: "frighton-university-sis",
    title: "Frighton University SIS",
    category: "Web application · Academic project",
    context: "Collaborative academic project",
    status: "Completed",
    summary:
      "Student self-service, administrative account management, and library integration with clear responsibilities across connected systems.",
    role: "Contributed student portal and admin workflows, backend services, database migrations, and SIS–LMS integration.",
    technologies: ["TypeScript", "React", "Express", "Supabase", "PostgreSQL"],
    overview:
      "A completed collaborative student information system with separate student and administrator experiences. Students can review their dashboard, schedules, transcript and GPA, cashier statements and receipts, holds, and profile. Administrators manage student accounts, inspect read-only student records, and review audit history. A Library self-service module connects catalog searches, reservations, loans, and fine information to the university Library Management System.",
    contributions: [
      "Implemented backend services, authenticated routes, and database migrations for the admin console.",
      "Contributed student portal pages and reusable student record views for academic and account information.",
      "Added student account creation with generated student numbers, optional photo uploads, invitation delivery, access changes, password recovery, and audit history.",
      "Implemented student profile and password-change APIs with identity checks and request limits.",
      "Implemented the SIS Library gateway, reservation workflows, and versioned library-debt synchronization with the LMS.",
      "Added typed development fixtures, database setup tools, and automated coverage for account and integration workflows.",
    ],
    features: [
      "Student dashboard, schedules, transcript, and GPA",
      "Read-only cashier statements, receipts, and holds",
      "Student profile and password changes",
      "Student account creation, invitations, and access management",
      "Searchable student records and filtered audit history",
      "Library catalog, reservations, loans, and fine display",
    ],
    challenge: {
      title: "Keeping connected systems accountable",
      description:
        "SIS owns student identity, eligibility, and holds, while LMS owns library inventory, reservations, loans, and fines. The browser reaches library services through SIS, with private API calls between systems. Versioned debt updates prevent older messages from overwriting newer hold state. Role checks and audit history keep administrative account changes separate from read-only academic and cashier records.",
    },
    links: [
      { label: "Repository", href: `${github}/frighton-university-sis` },
      {
        label: "My commits",
        href: `${github}/frighton-university-sis/commits/main/?author=PhonsekalLaure`,
      },
    ],
    visual: "sis",
    activity: projectActivity.sis,
    diagram: {
      label: "Separate responsibilities",
      title: "The right access. By design.",
      nodes: ["Student portal", "Role-aware API", "Admin accounts"],
      caption: "A simplified access diagram, not an application screenshot.",
    },
    screenshots: [],
    evidence: {
      verifiedOn: "2026-11-22",
      note: "The owner confirmed project completion on 2026-11-22. Reviewed the public GitHub README, current profile routes, Library operations runbook, and PhonsekalLaure-authored commits for student record views, profile/password APIs, account provisioning, and Library self-service. Collaborative ownership remains explicit. Completion describes the academic project; public application hosting and live email delivery were not verified.",
      references: [
        "SIS commits: acf5fde, ac70ee9, f71436b, c023fba",
        "README.md; server/src/routes/profileRoutes.ts",
        "docs/library-self-service-operations.md",
      ],
    },
  },
  {
    publication: "published",
    slug: "itso",
    title: "ITSO Equipment Management",
    category: "Web application · Equipment management",
    context: "Equipment management project",
    status: "Source available",
    summary:
      "Equipment availability from reservation through borrowing and returns, with removed reservations kept on record.",
    role: "Implemented inventory and borrow tracking, reservation soft deletion, and status filtering.",
    technologies: ["PHP", "CodeIgniter", "JavaScript"],
    overview:
      "ITSO brings equipment records, reservations, borrowing, and returns into a PHP web application. My contributions connect reservation state to inventory availability, with supporting updates to the administrative interfaces.",
    contributions: [
      "Added equipment inventory management and borrow tracking to the reservation controllers.",
      "Implemented soft deletion so reservations can be removed from active views while retaining their records.",
      "Aligned reservation status values across controller checks, dashboard filters, and action buttons.",
      "Filtered inactive equipment and users from reservation choices and refined inventory restoration rules.",
    ],
    features: [
      "Equipment inventory management",
      "Reservation approval, pickup, and cancellation",
      "Borrow and return tracking",
      "Soft deletion and inactive-record filtering",
    ],
    challenge: {
      title: "Keeping reservation state and inventory aligned",
      description:
        "A pending reservation, a canceled request, and a collected item need different inventory behavior. I tied the controller actions to reservation state and aligned the status labels used in the views. Soft deletion preserves reservation records while keeping removed entries out of the active workflow.",
    },
    links: [
      { label: "Repository", href: `${github}/itso` },
      {
        label: "My commits",
        href: `${github}/itso/commits/main/?author=PhonsekalLaure`,
      },
      { label: "Interface PR #7", href: `${github}/itso/pull/7` },
    ],
    visual: "itso",
    activity: projectActivity.itso,
    diagram: {
      label: "Inventory lifecycle",
      title: "From reservation to return.",
      nodes: ["Reservation", "Borrow tracking", "Equipment inventory"],
      caption:
        "A simplified equipment workflow diagram, not an application screenshot.",
    },
    screenshots: [],
    evidence: {
      verifiedOn: "2026-10-30",
      note: "Public repository, composer manifest, live reservation controller/routes, merged PR #7, and PhonsekalLaure-authored commits abc6582, 1e50d96, and be8b29b inspected through GitHub CLI. No production or deployment claims.",
      references: [
        "https://github.com/PhonsekalLaure/itso/commit/abc6582cfd65ca78b833ec7ce5082186b48b9177",
        "https://github.com/PhonsekalLaure/itso/commit/1e50d9681b8887aba69c7021ffb735a1dc393923",
        "https://github.com/PhonsekalLaure/itso/commit/be8b29bbf13b5c03fa01c37327db0634d39cc520",
      ],
    },
  },
  {
    publication: "draft",
    slug: "frighton-university-lms",
    title: "Frighton University Library Management System",
    category: "Academic project",
    context: "Academic library project",
    status: "Verification pending",
    summary:
      "A library management project with catalog, loan, and reservation routes and a server-side SIS integration bridge.",
    role: "Authored the initial full-stack scaffold, Supabase migrations, and SIS integration bridge.",
    technologies: [],
    overview: "",
    contributions: [],
    features: [],
    challenge: { title: "", description: "" },
    links: [],
    visual: "sis",
    activity: [],
    screenshots: [],
    diagram: { label: "", title: "", nodes: [], caption: "" },
    evidence: unverified,
  },
] satisfies Project[];
