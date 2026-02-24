export interface EngineScore {
  score: number;
  confidence: number;
  verdict: string;
  details: string[];
}

export interface SkillIntelligence extends EngineScore {
  skills: { name: string; level: "Beginner" | "Intermediate" | "Advanced" | "Expert"; depth: number; evidence: string }[];
  hiddenStrengths: string[];
  missingCritical: string[];
}

export interface AuthenticityEngine extends EngineScore {
  truthfulness: number;
  suspiciousFlags: { section: string; issue: string; severity: "Low" | "Medium" | "High" }[];
  patterns: string[];
}

export interface RiskPrediction extends EngineScore {
  joiningRisk: number;
  earlyAttrition: number;
  offerDrop: number;
  careerInstability: number;
  culturalMismatch: number;
  signals: string[];
}

export interface NegotiationIntelligence extends EngineScore {
  acceptanceProbability: number;
  counterOfferChance: number;
  expectedRange: { min: number; max: number; currency: string };
  compensationAlignment: "Underpaid" | "Market-Aligned" | "Overpaid";
  insights: string[];
}

export interface MarketIntelligence extends EngineScore {
  talentScarcity: number;
  replacementDifficulty: number;
  hiringCompetition: number;
  demandTrend: "Rising" | "Stable" | "Declining";
  insights: string[];
}

export interface RoleCompatibility extends EngineScore {
  profileType: string;
  builderVsMaintainer: number; // 0=Maintainer, 100=Builder
  executionVsArchitect: number;
  startupVsCorporate: number;
  icVsManager: number;
  ownershipCapacity: number;
  learningAgility: number;
  transitionSuccess: number;
}

export interface HiringDecision {
  classification: "Strong Hire" | "Hire" | "Risky Hire" | "Reject";
  successProbability: number;
  performanceBand: "Top 10%" | "Top 25%" | "Average" | "Below Average";
  rampUpWeeks: number;
  retentionProbability: number;
  narrative: string;
  keyReasons: string[];
}

export interface RecruiterInsights {
  probeInInterview: string[];
  hiddenRedFlags: string[];
  strengthsToBetOn: string[];
  hiringStrategy: string;
  interviewQuestions: { question: string; why: string; probes: string }[];
}

export interface CandidateAnalysis {
  id: string;
  candidate: string;
  email: string;
  jd: string;
  date: string;
  overallScore: number;
  overallConfidence: number;
  skillIntelligence: SkillIntelligence;
  authenticity: AuthenticityEngine;
  riskPrediction: RiskPrediction;
  negotiation: NegotiationIntelligence;
  market: MarketIntelligence;
  roleCompatibility: RoleCompatibility;
  hiringDecision: HiringDecision;
  recruiterInsights: RecruiterInsights;
}

export const mockCandidates: CandidateAnalysis[] = [
  {
    id: "c1",
    candidate: "Ankit Verma",
    email: "ankit@gmail.com",
    jd: "Sr. React Developer",
    date: "Feb 15, 2026",
    overallScore: 85,
    overallConfidence: 88,
    skillIntelligence: {
      score: 88,
      confidence: 91,
      verdict: "Expert-level frontend with strong system design signals",
      details: [
        "Deep React internals knowledge evidenced by custom hook architecture",
        "Performance optimization patterns: memoization, virtualization, code-splitting",
        "State management mastery across Redux, Zustand, and React Query",
      ],
      skills: [
        { name: "React", level: "Expert", depth: 95, evidence: "Built custom reconciler, advanced patterns in 3 production apps" },
        { name: "TypeScript", level: "Advanced", depth: 82, evidence: "Generic utility types, discriminated unions in shared libraries" },
        { name: "System Design", level: "Advanced", depth: 78, evidence: "Designed micro-frontend architecture serving 2M+ users" },
        { name: "Node.js", level: "Intermediate", depth: 60, evidence: "REST API development, basic middleware patterns" },
        { name: "CSS/Design Systems", level: "Advanced", depth: 80, evidence: "Built component library with design tokens" },
        { name: "Testing", level: "Intermediate", depth: 55, evidence: "Unit tests present but limited integration/e2e coverage" },
      ],
      hiddenStrengths: [
        "Strong architecture thinking — designs for scale before asked",
        "Cross-team collaboration signals from PR review patterns",
        "Mentoring evidence: led 2 internal bootcamps",
      ],
      missingCritical: [
        "No evidence of accessibility (a11y) expertise",
        "Limited CI/CD and DevOps exposure",
      ],
    },
    authenticity: {
      score: 82,
      confidence: 85,
      verdict: "Largely authentic with minor embellishments detected",
      details: [
        "Project ownership claims verified against GitHub contribution graph",
        "Timeline consistency: roles and durations align with LinkedIn",
        "Minor inflation detected in team size claims at previous startup",
      ],
      truthfulness: 84,
      suspiciousFlags: [
        { section: "Experience - TechCorp", issue: "Claims 'led a team of 15' but LinkedIn shows team of 8", severity: "Medium" },
        { section: "Skills", issue: "Lists 'Machine Learning' but no supporting project evidence", severity: "Low" },
      ],
      patterns: [
        "Consistent narrative across resume, LinkedIn, and GitHub",
        "Quantified achievements with verifiable metrics",
        "Minor skill-name stuffing in tools section",
      ],
    },
    riskPrediction: {
      score: 90,
      confidence: 87,
      verdict: "Low risk — stable career trajectory with clear growth pattern",
      details: [
        "Average tenure of 2.8 years shows healthy commitment",
        "Each transition shows clear career progression",
        "No gaps or unexplained transitions",
      ],
      joiningRisk: 15,
      earlyAttrition: 12,
      offerDrop: 18,
      careerInstability: 8,
      culturalMismatch: 20,
      signals: [
        "Currently in notice period — high joining intent",
        "Relocating for this role — slight attrition risk",
        "Previous companies are similar in culture to target",
      ],
    },
    negotiation: {
      score: 78,
      confidence: 80,
      verdict: "Moderate negotiation complexity — candidate is slightly underpaid",
      details: [
        "Current CTC is 15% below market median for this role",
        "Likely to accept within 20-30% hike range",
        "Low counter-offer risk from current employer",
      ],
      acceptanceProbability: 75,
      counterOfferChance: 25,
      expectedRange: { min: 2800000, max: 3500000, currency: "INR" },
      compensationAlignment: "Underpaid",
      insights: [
        "Candidate is motivated by role challenge over compensation",
        "Stock options or ESOPs would significantly increase acceptance",
        "Current employer unlikely to match — startup with funding constraints",
      ],
    },
    market: {
      score: 85,
      confidence: 82,
      verdict: "Highly competitive talent market — act fast",
      details: [
        "Sr. React developers with system design skills are in top 10% demand",
        "Average time-to-hire for this profile: 45 days",
        "3 competing offers likely based on profile strength",
      ],
      talentScarcity: 78,
      replacementDifficulty: 82,
      hiringCompetition: 85,
      demandTrend: "Rising",
      insights: [
        "React + TypeScript + System Design combination is rare",
        "Bangalore market sees 3x demand vs supply for this profile",
        "Compensation expectations rising 15% YoY in this segment",
      ],
    },
    roleCompatibility: {
      score: 85,
      confidence: 86,
      verdict: "Strong Builder-IC profile with emerging architect capabilities",
      details: [
        "Natural builder — thrives in greenfield projects",
        "IC track preferred but shows management potential",
        "Startup DNA with ability to operate in structured environments",
      ],
      profileType: "Builder-IC with Architect Potential",
      builderVsMaintainer: 82,
      executionVsArchitect: 65,
      startupVsCorporate: 70,
      icVsManager: 75,
      ownershipCapacity: 88,
      learningAgility: 85,
      transitionSuccess: 80,
    },
    hiringDecision: {
      classification: "Strong Hire",
      successProbability: 85,
      performanceBand: "Top 10%",
      rampUpWeeks: 4,
      retentionProbability: 78,
      narrative: "Ankit represents a high-conviction hire for the Sr. React Developer role. His deep expertise in React internals, combined with system design thinking and ownership mentality, positions him to deliver immediate impact. The minor authenticity flags around team size claims are cosmetic and don't affect core competency assessment. Market dynamics strongly favor fast action — this candidate will likely receive competing offers within 2-3 weeks. Recommended strategy: expedite final round and present competitive offer with equity component to maximize acceptance probability.",
      keyReasons: [
        "Expert-level React skills with production-scale evidence",
        "Strong ownership and builder mentality",
        "Low career risk with stable progression",
        "Market scarcity makes this profile high-value",
      ],
    },
    recruiterInsights: {
      probeInInterview: [
        "Verify the team size claims at TechCorp — ask for specific team structure",
        "Probe accessibility knowledge — critical gap for senior role",
        "Test system design depth with a live architecture problem",
        "Explore CI/CD exposure to assess full-stack maturity",
      ],
      hiddenRedFlags: [
        "Relocation dependency — could become attrition risk if personal situation changes",
        "No accessibility expertise could slow down compliance initiatives",
        "Slight tendency to oversell leadership experience",
      ],
      strengthsToBetOn: [
        "Architecture instinct — will elevate entire team's code quality",
        "Mentoring ability — can accelerate junior developer growth",
        "Performance optimization expertise — rare and immediately valuable",
      ],
      hiringStrategy: "Fast-track to final round. Prepare competitive offer with equity/ESOPs. Highlight technical challenge and growth trajectory in the role. Address relocation support proactively. Close within 1 week of final round to beat competing offers.",
      interviewQuestions: [
        {
          question: "Walk me through a time you had to refactor a major system. What was your approach and what tradeoffs did you make?",
          why: "Tests architectural thinking and ownership depth",
          probes: "Follow up on how they handled stakeholder pushback and measured success",
        },
        {
          question: "How would you approach building accessibility into an existing component library?",
          why: "Directly addresses the identified skill gap in a11y",
          probes: "Look for awareness of WCAG guidelines and progressive enhancement",
        },
        {
          question: "Describe your approach to performance optimization in a React app with 100k+ DOM nodes",
          why: "Validates claimed expertise in performance at scale",
          probes: "Expect mentions of virtualization, lazy loading, profiling tools",
        },
        {
          question: "Tell me about the team of 15 you led at TechCorp. What was the structure and your specific role?",
          why: "Authenticity verification — team size flag from analysis",
          probes: "Listen for consistency with resume claims, note any corrections",
        },
      ],
    },
  },
  {
    id: "c2",
    candidate: "Lisa Chen",
    email: "lisa@gmail.com",
    jd: "Backend Engineer",
    date: "Feb 14, 2026",
    overallScore: 72,
    overallConfidence: 79,
    skillIntelligence: {
      score: 75,
      confidence: 80,
      verdict: "Solid backend fundamentals with gaps in distributed systems",
      details: [
        "Strong Python and Django proficiency with production evidence",
        "Database design skills are above average",
        "Limited exposure to microservices and event-driven architecture",
      ],
      skills: [
        { name: "Python", level: "Advanced", depth: 80, evidence: "3 years production Django, FastAPI projects" },
        { name: "PostgreSQL", level: "Advanced", depth: 75, evidence: "Query optimization, indexing strategies in production" },
        { name: "REST APIs", level: "Advanced", depth: 78, evidence: "Designed APIs serving 500k+ requests/day" },
        { name: "Docker", level: "Intermediate", depth: 55, evidence: "Containerized applications but limited orchestration" },
        { name: "AWS", level: "Intermediate", depth: 50, evidence: "EC2, S3, RDS usage but no serverless experience" },
      ],
      hiddenStrengths: [
        "Strong data modeling instincts",
        "Clean code practices evident from open-source contributions",
      ],
      missingCritical: [
        "No microservices architecture experience",
        "Missing message queue / event-driven patterns",
        "No Kubernetes or container orchestration",
      ],
    },
    authenticity: {
      score: 70,
      confidence: 72,
      verdict: "Generally authentic but some claims lack supporting evidence",
      details: [
        "Scale claims need verification — '500k requests/day' seems high for company size",
        "Skills section lists technologies without project context",
      ],
      truthfulness: 72,
      suspiciousFlags: [
        { section: "Experience - DataFlow Inc", issue: "Scale claims inconsistent with company's known traffic", severity: "Medium" },
        { section: "Skills", issue: "Lists Kubernetes but no project mentions it", severity: "Medium" },
      ],
      patterns: [
        "Resume follows common template with generic action verbs",
        "Quantified metrics present but some seem inflated",
      ],
    },
    riskPrediction: {
      score: 65,
      confidence: 70,
      verdict: "Moderate risk — short tenure at last two roles is concerning",
      details: [
        "1.2 year average at last 2 companies",
        "Frequent role changes suggest unclear career direction",
      ],
      joiningRisk: 30,
      earlyAttrition: 40,
      offerDrop: 25,
      careerInstability: 45,
      culturalMismatch: 35,
      signals: [
        "Seeking role for 'better growth' — may leave if expectations unmet",
        "Last two exits were within probation-adjacent periods",
        "No evidence of long-term project ownership",
      ],
    },
    negotiation: {
      score: 80,
      confidence: 78,
      verdict: "Straightforward negotiation expected — market-aligned expectations",
      details: [
        "Current compensation is at market median",
        "Expecting standard 20-25% hike",
      ],
      acceptanceProbability: 70,
      counterOfferChance: 35,
      expectedRange: { min: 1800000, max: 2200000, currency: "INR" },
      compensationAlignment: "Market-Aligned",
      insights: [
        "Multiple active applications — competitive pressure exists",
        "Benefits and WFH flexibility could be decisive factors",
      ],
    },
    market: {
      score: 68,
      confidence: 75,
      verdict: "Moderate market — replaceable but hiring timeline may extend",
      details: [
        "Backend Python developers are available but quality varies",
        "Average time-to-hire: 30 days",
      ],
      talentScarcity: 45,
      replacementDifficulty: 50,
      hiringCompetition: 55,
      demandTrend: "Stable",
      insights: [
        "Python backend is a well-supplied market segment",
        "Quality candidates with strong system design are harder to find",
      ],
    },
    roleCompatibility: {
      score: 68,
      confidence: 72,
      verdict: "Execution-oriented IC — needs structured environment",
      details: [
        "Works best with clear specifications and defined scope",
        "Not a natural architect — needs technical leadership above",
      ],
      profileType: "Executor-IC, Structured Environment",
      builderVsMaintainer: 40,
      executionVsArchitect: 30,
      startupVsCorporate: 35,
      icVsManager: 85,
      ownershipCapacity: 55,
      learningAgility: 65,
      transitionSuccess: 60,
    },
    hiringDecision: {
      classification: "Risky Hire",
      successProbability: 62,
      performanceBand: "Average",
      rampUpWeeks: 8,
      retentionProbability: 55,
      narrative: "Lisa shows solid Python backend skills but the role demands distributed systems expertise she currently lacks. Combined with a pattern of short tenures, there's meaningful risk of early attrition or underperformance. If hired, she'd need significant mentoring and a structured ramp-up plan. Consider only if timeline pressure demands it and a senior engineer can provide guidance. Otherwise, continue pipeline for a stronger match.",
      keyReasons: [
        "Missing critical microservices and distributed systems skills",
        "Short tenure pattern raises retention concerns",
        "Would require 8+ weeks ramp-up with mentoring",
        "Authenticity flags on scale claims need verification",
      ],
    },
    recruiterInsights: {
      probeInInterview: [
        "Deep-dive into reasons for leaving last two roles — look for patterns",
        "Test distributed systems knowledge with a practical scenario",
        "Verify the 500k requests/day claim with architecture details",
      ],
      hiddenRedFlags: [
        "Pattern of leaving before completing major projects",
        "Skills inflation — lists technologies she's only explored",
        "May struggle in ambiguous, fast-paced environments",
      ],
      strengthsToBetOn: [
        "Clean code discipline is genuinely strong",
        "Database design skills could be very valuable",
        "Shows genuine interest in learning — just needs direction",
      ],
      hiringStrategy: "Proceed with caution. Conduct a technical deep-dive specifically on distributed systems. If she demonstrates learning agility and genuine interest, consider for a mid-level role instead. Set clear 90-day milestones if hired.",
      interviewQuestions: [
        {
          question: "Why did you leave your last two roles within 18 months each?",
          why: "Directly addresses the career instability signal",
          probes: "Listen for accountability vs blaming external factors",
        },
        {
          question: "Design a notification system that handles 1M events per day. Walk me through the architecture.",
          why: "Tests distributed systems gap identified in analysis",
          probes: "Look for awareness of message queues, event sourcing, eventual consistency",
        },
      ],
    },
  },
  {
    id: "c3",
    candidate: "James Wilson",
    email: "james@outlook.com",
    jd: "DevOps Lead",
    date: "Feb 14, 2026",
    overallScore: 91,
    overallConfidence: 92,
    skillIntelligence: {
      score: 92,
      confidence: 94,
      verdict: "Exceptional DevOps expertise with strong leadership signals",
      details: [
        "Deep Kubernetes mastery with multi-cluster production experience",
        "Infrastructure-as-Code expertise across Terraform and Pulumi",
        "Incident management and SRE practices are world-class",
      ],
      skills: [
        { name: "Kubernetes", level: "Expert", depth: 95, evidence: "Managed 50+ node clusters, custom operators, service mesh" },
        { name: "Terraform", level: "Expert", depth: 90, evidence: "Multi-cloud IaC for 200+ resources, module architecture" },
        { name: "AWS", level: "Expert", depth: 92, evidence: "Solutions Architect Pro certified, 5 years production" },
        { name: "CI/CD", level: "Expert", depth: 88, evidence: "Built zero-downtime deployment pipelines for 20+ services" },
        { name: "Python/Go", level: "Advanced", depth: 75, evidence: "Automation tooling and custom Kubernetes operators" },
        { name: "Security", level: "Advanced", depth: 80, evidence: "Implemented zero-trust architecture, SOC2 compliance" },
      ],
      hiddenStrengths: [
        "Cost optimization expertise — saved $2M/year in cloud spend",
        "Cross-functional leadership — bridges dev and ops naturally",
        "Incident post-mortem culture builder",
      ],
      missingCritical: [],
    },
    authenticity: {
      score: 95,
      confidence: 93,
      verdict: "Highly authentic — claims consistently verified across sources",
      details: [
        "AWS certification independently verifiable",
        "GitHub contributions align with claimed expertise areas",
        "Conference talk recordings confirm deep knowledge",
      ],
      truthfulness: 96,
      suspiciousFlags: [],
      patterns: [
        "Detailed, specific achievements with verifiable metrics",
        "Consistent narrative across all professional platforms",
        "No signs of inflation or embellishment",
      ],
    },
    riskPrediction: {
      score: 88,
      confidence: 90,
      verdict: "Low risk — strong career trajectory with leadership growth",
      details: [
        "Average tenure of 3.5 years with increasing responsibility",
        "Each move represents clear career progression",
      ],
      joiningRisk: 10,
      earlyAttrition: 8,
      offerDrop: 12,
      careerInstability: 5,
      culturalMismatch: 15,
      signals: [
        "Actively seeking leadership role — strong alignment with position",
        "Current company is downsizing — motivated to move",
        "Cultural fit indicators are strong for target company",
      ],
    },
    negotiation: {
      score: 85,
      confidence: 83,
      verdict: "Will negotiate firmly but fairly — premium talent expects premium offer",
      details: [
        "Current compensation is above market — expects similar or better",
        "Total comp focus including equity and benefits",
      ],
      acceptanceProbability: 80,
      counterOfferChance: 20,
      expectedRange: { min: 4500000, max: 5500000, currency: "INR" },
      compensationAlignment: "Market-Aligned",
      insights: [
        "Values technical challenge and team quality over pure compensation",
        "Equity/ESOPs would be highly attractive",
        "Remote flexibility is a strong decision factor",
      ],
    },
    market: {
      score: 90,
      confidence: 88,
      verdict: "Extremely scarce talent — decisive action required",
      details: [
        "DevOps leads with this depth are in top 5% of market",
        "Average time-to-hire: 60+ days for comparable profiles",
      ],
      talentScarcity: 92,
      replacementDifficulty: 90,
      hiringCompetition: 88,
      demandTrend: "Rising",
      insights: [
        "K8s + Terraform + AWS trifecta is exceptionally rare",
        "FAANG companies actively recruiting this profile",
        "Compensation expectations increasing 20% YoY",
      ],
    },
    roleCompatibility: {
      score: 90,
      confidence: 91,
      verdict: "Natural leader-builder — ideal for DevOps Lead role",
      details: [
        "Combines deep IC skills with proven leadership ability",
        "Can operate in both startup chaos and enterprise structure",
      ],
      profileType: "Builder-Leader, Versatile",
      builderVsMaintainer: 85,
      executionVsArchitect: 80,
      startupVsCorporate: 60,
      icVsManager: 45,
      ownershipCapacity: 95,
      learningAgility: 90,
      transitionSuccess: 92,
    },
    hiringDecision: {
      classification: "Strong Hire",
      successProbability: 91,
      performanceBand: "Top 10%",
      rampUpWeeks: 3,
      retentionProbability: 82,
      narrative: "James is an exceptional candidate for the DevOps Lead position. His combination of deep technical expertise, leadership capability, and authentic professional profile makes him a rare find. The market data strongly supports aggressive pursuit — candidates of this caliber are typically off-market within 2 weeks. His current company's downsizing creates a unique opportunity window. Recommend immediate offer with competitive equity component and remote flexibility to maximize acceptance. This is a high-conviction, low-risk hire.",
      keyReasons: [
        "Expert-level skills across all required DevOps technologies",
        "Proven leadership with team-building track record",
        "Highest authenticity score — what you see is what you get",
        "Market scarcity makes this a rare opportunity",
      ],
    },
    recruiterInsights: {
      probeInInterview: [
        "Explore leadership philosophy and team building approach",
        "Test strategic thinking with a multi-year platform evolution scenario",
        "Discuss cost optimization strategies to validate $2M claim",
      ],
      hiddenRedFlags: [
        "May have high expectations for team quality and tooling budget",
        "Could find slower-paced environments frustrating",
      ],
      strengthsToBetOn: [
        "Can single-handedly transform infrastructure culture",
        "Cost optimization expertise pays for itself",
        "Will attract and retain other strong DevOps talent",
      ],
      hiringStrategy: "Priority hire. Schedule final round within 48 hours. Prepare offer with equity and remote flexibility before interview. CEO/CTO should participate in final round to demonstrate company commitment. Close within 3 days of final round.",
      interviewQuestions: [
        {
          question: "How would you build a DevOps team from scratch for a company scaling from 5 to 50 services?",
          why: "Tests leadership vision and strategic planning",
          probes: "Look for hiring philosophy, tooling strategy, culture building",
        },
        {
          question: "Tell me about the $2M cloud cost optimization. What was your methodology?",
          why: "Validates a key claim and tests analytical depth",
          probes: "Expect specifics: right-sizing, reserved instances, architecture changes",
        },
      ],
    },
  },
  {
    id: "c4",
    candidate: "Priya Nair",
    email: "priya@yahoo.com",
    jd: "Sr. React Developer",
    date: "Feb 13, 2026",
    overallScore: 58,
    overallConfidence: 75,
    skillIntelligence: {
      score: 55,
      confidence: 70,
      verdict: "Junior-to-mid level skills — not ready for senior role",
      details: [
        "Basic React knowledge without advanced pattern usage",
        "No evidence of performance optimization or architecture thinking",
        "Copy-paste coding patterns detected from project analysis",
      ],
      skills: [
        { name: "React", level: "Intermediate", depth: 50, evidence: "CRUD apps with basic hooks, no custom abstractions" },
        { name: "JavaScript", level: "Intermediate", depth: 55, evidence: "ES6 syntax but limited deep JS knowledge" },
        { name: "CSS", level: "Beginner", depth: 35, evidence: "Bootstrap dependency, minimal custom styling" },
        { name: "TypeScript", level: "Beginner", depth: 30, evidence: "Basic types only, uses 'any' frequently" },
        { name: "Git", level: "Intermediate", depth: 50, evidence: "Basic branching, no evidence of complex workflows" },
      ],
      hiddenStrengths: [
        "Quick learner based on rapid technology adoption timeline",
        "UI/UX sensibility — designs are user-friendly despite technical limitations",
      ],
      missingCritical: [
        "No TypeScript proficiency — critical for senior React role",
        "No testing knowledge whatsoever",
        "No state management beyond basic useState",
        "No performance optimization awareness",
      ],
    },
    authenticity: {
      score: 48,
      confidence: 65,
      verdict: "Significant embellishment detected — senior claims unsupported",
      details: [
        "Claims 'Senior Frontend Developer' title but work output is junior level",
        "Multiple copied project descriptions found online",
        "Skill list includes technologies with zero project evidence",
      ],
      truthfulness: 45,
      suspiciousFlags: [
        { section: "Title", issue: "Senior title claimed but code quality suggests 1-2 years experience", severity: "High" },
        { section: "Projects", issue: "2 project descriptions match online templates word-for-word", severity: "High" },
        { section: "Skills", issue: "Lists Redux, GraphQL, Next.js with zero supporting evidence", severity: "Medium" },
        { section: "Experience", issue: "Timeline gaps don't add up to claimed years of experience", severity: "Medium" },
      ],
      patterns: [
        "Resume appears heavily templated with generic descriptions",
        "Skill section is inflated with trending technologies",
        "Quantified metrics are suspiciously round numbers",
      ],
    },
    riskPrediction: {
      score: 70,
      confidence: 72,
      verdict: "High risk for senior role — moderate risk if repositioned as mid-level",
      details: [
        "Will struggle with senior-level expectations",
        "Performance issues likely within first quarter",
      ],
      joiningRisk: 20,
      earlyAttrition: 55,
      offerDrop: 15,
      careerInstability: 35,
      culturalMismatch: 50,
      signals: [
        "Skill gap will become apparent quickly in senior role",
        "May feel overwhelmed and disengage",
        "Cultural expectations of senior autonomy won't be met",
      ],
    },
    negotiation: {
      score: 60,
      confidence: 68,
      verdict: "Expectations likely misaligned with actual market value",
      details: [
        "Expecting senior-level compensation for mid-level skills",
        "May accept mid-level offer if positioned correctly",
      ],
      acceptanceProbability: 40,
      counterOfferChance: 10,
      expectedRange: { min: 1200000, max: 1600000, currency: "INR" },
      compensationAlignment: "Overpaid",
      insights: [
        "Current compensation may already be above skill-level market rate",
        "Repositioning as mid-level with growth plan could work",
      ],
    },
    market: {
      score: 52,
      confidence: 70,
      verdict: "Easily replaceable — abundant mid-level React talent available",
      details: [
        "Mid-level React developers are well-supplied in market",
        "Better candidates available at similar compensation",
      ],
      talentScarcity: 20,
      replacementDifficulty: 15,
      hiringCompetition: 25,
      demandTrend: "Stable",
      insights: [
        "No urgency to hire this profile — pipeline has better options",
        "Market has 5x supply at this skill level",
      ],
    },
    roleCompatibility: {
      score: 52,
      confidence: 68,
      verdict: "Maintainer profile — needs guidance and structure",
      details: [
        "Can execute well-defined tasks but struggles with ambiguity",
        "Not ready for the ownership expected in senior role",
      ],
      profileType: "Maintainer-IC, Needs Guidance",
      builderVsMaintainer: 25,
      executionVsArchitect: 20,
      startupVsCorporate: 30,
      icVsManager: 90,
      ownershipCapacity: 30,
      learningAgility: 70,
      transitionSuccess: 35,
    },
    hiringDecision: {
      classification: "Reject",
      successProbability: 35,
      performanceBand: "Below Average",
      rampUpWeeks: 16,
      retentionProbability: 40,
      narrative: "Priya does not meet the requirements for a Senior React Developer position. The analysis reveals significant skill gaps in TypeScript, testing, state management, and performance optimization — all critical for the senior role. The authenticity analysis raises serious concerns about resume padding, with copied project descriptions and inflated skill claims. While she shows learning agility and UI sensibility, these are insufficient to bridge the gap. Recommendation: Do not proceed for senior role. Could be considered for a junior-mid frontend position in a structured team with mentoring, but only after addressing the authenticity concerns directly in interview.",
      keyReasons: [
        "Critical skill gaps across TypeScript, testing, and architecture",
        "High authenticity concerns — copied descriptions, inflated claims",
        "16-week ramp-up is unacceptable for senior position",
        "Better candidates readily available in market",
      ],
    },
    recruiterInsights: {
      probeInInterview: [
        "Live coding test mandatory — validate actual React proficiency",
        "Ask about the specific projects listed — look for genuine depth",
        "Probe TypeScript knowledge directly with practical examples",
      ],
      hiddenRedFlags: [
        "Copied project descriptions indicate integrity concerns",
        "Gap between claimed and actual experience level is significant",
        "May have been over-promoted at previous company",
      ],
      strengthsToBetOn: [
        "Learning agility is genuinely good — fast technology adoption",
        "UI/UX sensibility could be channeled into design system work",
      ],
      hiringStrategy: "Do not proceed for Sr. React Developer role. If mid-level React Developer positions are open, consider after a thorough live coding assessment. Address authenticity concerns directly in any interview — candidate's response will reveal character.",
      interviewQuestions: [
        {
          question: "Let's build a small feature together. Create a searchable, filterable list with debouncing. Talk through your approach.",
          why: "Live coding reveals actual skill level vs resume claims",
          probes: "Watch for: custom hooks, TypeScript usage, performance awareness",
        },
        {
          question: "Tell me about [copied project] in your own words. What was the hardest technical challenge?",
          why: "Tests whether the project is genuinely theirs",
          probes: "Vague answers or inability to go deep confirms copied description",
        },
      ],
    },
  },
];
