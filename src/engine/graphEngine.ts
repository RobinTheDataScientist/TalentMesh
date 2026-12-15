import {
  AdjacentSkillMatch,
  AnyGraphNode,
  CandidateMatch,
  CertificationNode,
  DemandNode,
  DomainNode,
  DomainProjectMatch,
  EmployeeNode,
  EmployeeSkillRef,
  ExactSkillMatch,
  GraphEdge,
  GraphInsights,
  GraphNodeMeta,
  ProjectNode,
  SkillBridge,
  SkillBridgeStep,
  SkillGapRow,
  SkillNode,
  SkillRelation,
  Subgraph,
  SyntheticDataset,
  UserSession
} from "../types";

export interface RoleAccessScope {
  visibleProjects: ProjectNode[];
  visibleDemands: DemandNode[];
  visibleEmployees: EmployeeNode[];
  allowedProjectIds: Set<string>;
  allowedDemandIds: Set<string>;
  allowedEmployeeIds: Set<string>;
  hideOtherEngineers: boolean;
}

const GRADE_RANK: Record<string, number> = {
  Junior: 1,
  "Mid-Senior": 2,
  Senior: 3,
  Lead: 4,
  Principal: 5,
  Director: 6
};

function daysBetween(dateStrA: string, dateStrB: string): number {
  const a = new Date(dateStrA + "T00:00:00Z");
  const b = new Date(dateStrB + "T00:00:00Z");
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

interface SkillAdjItem {
  to: string;
  type: string;
  direction: "out" | "in";
  weight: number;
}

export class KnowledgeGraphEngine {
  private seedData: SyntheticDataset;
  public today: string;
  public nodes: Map<string, AnyGraphNode> = new Map();
  public edges: GraphEdge[] = [];
  public outEdges: Map<string, GraphEdge[]> = new Map();
  public inEdges: Map<string, GraphEdge[]> = new Map();
  private skillAdj: Map<string, SkillAdjItem[]> = new Map();

  public domains: DomainNode[] = [];
  public certifications: CertificationNode[] = [];
  public skills: SkillNode[] = [];
  public projects: ProjectNode[] = [];
  public employees: EmployeeNode[] = [];
  public demands: DemandNode[] = [];
  private skillRelations: SkillRelation[] = [];

  constructor(seedData: SyntheticDataset) {
    this.seedData = seedData;
    this.today = seedData.TODAY;
    this.reset();
  }

  public reset(): void {
    const d = this.seedData;
    this.domains = d.DOMAINS.map((x) => ({ ...x }));
    this.certifications = d.CERTIFICATIONS.map((x) => ({ ...x }));
    this.skills = d.SKILLS.map((x) => ({ ...x }));
    this.projects = d.PROJECTS.map((x) => ({ ...x }));
    this.employees = d.EMPLOYEES.map((x) => JSON.parse(JSON.stringify(x)));
    this.demands = d.DEMANDS.map((x) => JSON.parse(JSON.stringify(x)));
    this.skillRelations = d.SKILL_RELATIONS.map((x) => ({ ...x }));
    this.rebuildIndex();
  }

  private addNode(node: AnyGraphNode): void {
    this.nodes.set(node.id, node);
    if (!this.outEdges.has(node.id)) this.outEdges.set(node.id, []);
    if (!this.inEdges.has(node.id)) this.inEdges.set(node.id, []);
  }

  private addEdge(
    source: string,
    target: string,
    type: string,
    meta: Partial<GraphEdge> = {}
  ): void {
    if (!this.nodes.has(source) || !this.nodes.has(target)) return;
    const edge: GraphEdge = {
      id: `${source}__${type}__${target}`,
      source,
      target,
      type,
      ...meta
    };
    this.edges.push(edge);
    this.outEdges.get(source)?.push(edge);
    this.inEdges.get(target)?.push(edge);
  }

  private rebuildIndex(): void {
    this.nodes.clear();
    this.edges = [];
    this.outEdges.clear();
    this.inEdges.clear();
    this.skillAdj.clear();

    this.domains.forEach((n) => this.addNode(n));
    this.certifications.forEach((n) => this.addNode(n));
    this.skills.forEach((n) => {
      this.addNode(n);
      this.skillAdj.set(n.id, []);
    });
    this.projects.forEach((n) => this.addNode(n));
    this.employees.forEach((n) => this.addNode(n));
    this.demands.forEach((n) => this.addNode(n));

    this.skillRelations.forEach((rel) => {
      this.addEdge(rel.source, rel.target, rel.type, { weight: rel.weight });
      if (this.skillAdj.has(rel.source) && this.skillAdj.has(rel.target)) {
        this.skillAdj.get(rel.source)?.push({
          to: rel.target,
          type: rel.type,
          direction: "out",
          weight: rel.weight
        });
        const revDiscount = rel.type === "SUBSKILL_OF" ? 0.88 : 1.0;
        this.skillAdj.get(rel.target)?.push({
          to: rel.source,
          type: rel.type,
          direction: "in",
          weight: rel.weight * revDiscount
        });
      }
    });

    this.projects.forEach((p) => {
      if (p.domain) this.addEdge(p.id, p.domain, "IN_DOMAIN");
    });

    this.employees.forEach((e) => {
      e.skills.forEach((s) => {
        this.addEdge(e.id, s.id, "HAS_SKILL", { level: s.level });
      });
      e.projects.forEach((p) => {
        this.addEdge(e.id, p.id, "WORKED_ON", { role: p.role });
      });
      e.certs.forEach((cId) => {
        this.addEdge(e.id, cId, "HOLDS_CERT");
      });
    });

    this.demands.forEach((dem) => {
      dem.requiredSkills.forEach((sId) => {
        this.addEdge(dem.id, sId, "REQUIRES_SKILL", { priority: "required" });
      });
      dem.niceToHaveSkills.forEach((sId) => {
        this.addEdge(dem.id, sId, "PREFERS_SKILL", { priority: "nice" });
      });
      if (dem.domain) this.addEdge(dem.id, dem.domain, "FOR_DOMAIN");
    });
  }

  public getAccessScope(session: UserSession): RoleAccessScope {
    if (session.role === "HR") {
      return {
        visibleProjects: this.projects,
        visibleDemands: this.demands,
        visibleEmployees: this.employees,
        allowedProjectIds: new Set(this.projects.map((p) => p.id)),
        allowedDemandIds: new Set(this.demands.map((d) => d.id)),
        allowedEmployeeIds: new Set(this.employees.map((e) => e.id)),
        hideOtherEngineers: false
      };
    }

    if (session.role === "DM") {
      const visibleProjects = this.projects.filter((p) => p.ownerDmId === session.id);
      const allowedProjectIds = new Set(visibleProjects.map((p) => p.id));
      const visibleDemands = this.demands.filter((d) => d.ownerDmId === session.id);
      const allowedDemandIds = new Set(visibleDemands.map((d) => d.id));
      const visibleEmployees = this.employees.filter(
        (e) => e.isCustom || e.projects.some((p) => allowedProjectIds.has(p.id))
      );
      const allowedEmployeeIds = new Set(visibleEmployees.map((e) => e.id));

      return {
        visibleProjects,
        visibleDemands,
        visibleEmployees,
        allowedProjectIds,
        allowedDemandIds,
        allowedEmployeeIds,
        hideOtherEngineers: false
      };
    }

    // CONSULTANT: sees all projects, open roles, and skills — NEVER other engineers
    const allowedEmployeeIds = new Set<string>(
      session.linkedEmployeeId ? [session.linkedEmployeeId] : []
    );
    const visibleEmployees = this.employees.filter((e) => allowedEmployeeIds.has(e.id));

    return {
      visibleProjects: this.projects,
      visibleDemands: this.demands,
      visibleEmployees,
      allowedProjectIds: new Set(this.projects.map((p) => p.id)),
      allowedDemandIds: new Set(this.demands.map((d) => d.id)),
      allowedEmployeeIds,
      hideOtherEngineers: true
    };
  }

  public getStats() {
    return {
      totalNodes: this.nodes.size,
      totalEdges: this.edges.length,
      employees: this.employees.length,
      skills: this.skills.length,
      projects: this.projects.length,
      domains: this.domains.length,
      demands: this.demands.length
    };
  }

  public getEmployeeDomains(emp: EmployeeNode): {
    domIds: Set<string>;
    projDetails: DomainProjectMatch[];
  } {
    const domIds = new Set<string>();
    const projDetails: DomainProjectMatch[] = [];
    emp.projects.forEach((pRef) => {
      const proj = this.nodes.get(pRef.id) as ProjectNode | undefined;
      if (proj && proj.domain) {
        domIds.add(proj.domain);
        const dom = this.nodes.get(proj.domain);
        projDetails.push({
          projectId: proj.id,
          projectLabel: proj.label,
          role: pRef.role,
          domainId: proj.domain,
          domainLabel: dom ? dom.label : proj.domain
        });
      }
    });
    return { domIds, projDetails };
  }

  public findSkillBridge(
    empSkillId: string,
    targetSkillId: string,
    maxHops = 2
  ): SkillBridge | null {
    if (empSkillId === targetSkillId) {
      return { hops: 0, weight: 1.0, steps: [] };
    }

    const queue: {
      id: string;
      hops: number;
      weight: number;
      steps: SkillBridgeStep[];
    }[] = [{ id: empSkillId, hops: 0, weight: 1.0, steps: [] }];
    const bestSeen = new Map<string, number>([[empSkillId, 1.0]]);
    let bestResult: SkillBridge | null = null;

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.hops >= maxHops) continue;

      const neighbors = this.skillAdj.get(curr.id) || [];
      for (const edge of neighbors) {
        const nextWeight = curr.weight * edge.weight * (curr.hops === 0 ? 1 : 0.78);
        const stepInfo: SkillBridgeStep = {
          from: curr.id,
          to: edge.to,
          type: edge.type,
          direction: edge.direction
        };
        const nextSteps = curr.steps.concat([stepInfo]);

        if (edge.to === targetSkillId) {
          if (!bestResult || nextWeight > bestResult.weight) {
            bestResult = {
              hops: curr.hops + 1,
              weight: nextWeight,
              steps: nextSteps
            };
          }
          continue;
        }

        const prevBest = bestSeen.get(edge.to) || 0;
        if (nextWeight > prevBest && curr.hops + 1 < maxHops) {
          bestSeen.set(edge.to, nextWeight);
          queue.push({
            id: edge.to,
            hops: curr.hops + 1,
            weight: nextWeight,
            steps: nextSteps
          });
        }
      }
    }

    return bestResult;
  }

  public scoreCandidates(
    spec: DemandNode,
    options: {
      includeAdjacent?: boolean;
      maxDays?: number | null;
      location?: string;
      minScore?: number;
      allowedEmployeeIds?: Set<string>;
    } = {}
  ): CandidateMatch[] {
    const includeAdjacent = options.includeAdjacent !== false;
    const maxDaysFilter = options.maxDays ?? null;
    const locationFilter =
      options.location && options.location !== "All"
        ? options.location.toLowerCase()
        : null;
    const minScoreFilter = options.minScore || 0;
    const allowedEmployeeIds = options.allowedEmployeeIds;

    const reqSkills = spec.requiredSkills || [];
    const niceSkills = spec.niceToHaveSkills || [];
    const targetDomain = spec.domain || null;
    const minGrade = spec.minGrade || null;
    const refDate = spec.targetStartDate || this.today;

    const results: CandidateMatch[] = [];

    for (const emp of this.employees) {
      if (allowedEmployeeIds && !allowedEmployeeIds.has(emp.id)) continue;
      const daysUntilAvail = daysBetween(this.today, emp.availabilityDate);
      if (maxDaysFilter !== null && daysUntilAvail > maxDaysFilter) continue;
      if (locationFilter && !emp.location.toLowerCase().includes(locationFilter)) {
        continue;
      }

      const empSkillMap = new Map<string, EmployeeSkillRef>();
      emp.skills.forEach((s) => empSkillMap.set(s.id, s));

      const exactMatches: ExactSkillMatch[] = [];
      const adjacentMatches: AdjacentSkillMatch[] = [];
      const missingSkills: { skillId: string; label: string }[] = [];
      let requiredScoreSum = 0;
      let keywordRequiredSum = 0;

      for (const reqId of reqSkills) {
        const reqNode = this.nodes.get(reqId);
        if (!reqNode) continue;

        if (empSkillMap.has(reqId)) {
          const sInfo = empSkillMap.get(reqId)!;
          const profFactor = 0.65 + (sInfo.level / 5) * 0.35;
          requiredScoreSum += profFactor;
          keywordRequiredSum += profFactor;
          exactMatches.push({
            skillId: reqId,
            label: reqNode.label,
            level: sInfo.level,
            years: sInfo.years
          });
        } else if (includeAdjacent) {
          let bestBridge: (SkillBridge & { effWeight: number }) | null = null;
          let bestEmpSkill: EmployeeSkillRef | null = null;

          for (const sInfo of emp.skills) {
            const bridge = this.findSkillBridge(sInfo.id, reqId, 2);
            if (bridge) {
              const effWeight = bridge.weight * (0.65 + (sInfo.level / 5) * 0.35);
              if (!bestBridge || effWeight > bestBridge.effWeight) {
                bestBridge = { ...bridge, effWeight };
                bestEmpSkill = sInfo;
              }
            }
          }

          if (bestBridge && bestEmpSkill && bestBridge.effWeight >= 0.38) {
            const transferCredit = Math.min(0.78, bestBridge.effWeight * 0.85);
            requiredScoreSum += transferCredit;
            const empSkillNode = this.nodes.get(bestEmpSkill.id);
            adjacentMatches.push({
              requiredSkillId: reqId,
              requiredLabel: reqNode.label,
              employeeSkillId: bestEmpSkill.id,
              employeeSkillLabel: empSkillNode ? empSkillNode.label : bestEmpSkill.id,
              employeeSkillLevel: bestEmpSkill.level,
              hops: bestBridge.hops,
              weight: bestBridge.weight,
              steps: bestBridge.steps
            });
          } else {
            missingSkills.push({ skillId: reqId, label: reqNode.label });
          }
        } else {
          missingSkills.push({ skillId: reqId, label: reqNode.label });
        }
      }

      const niceMatches: { skillId: string; label: string; exact: boolean }[] = [];
      let niceBonus = 0;
      for (const niceId of niceSkills) {
        const niceNode = this.nodes.get(niceId);
        if (!niceNode) continue;
        if (empSkillMap.has(niceId)) {
          niceBonus += 1;
          niceMatches.push({ skillId: niceId, label: niceNode.label, exact: true });
        } else if (includeAdjacent) {
          for (const sInfo of emp.skills) {
            const bridge = this.findSkillBridge(sInfo.id, niceId, 1);
            if (bridge && bridge.weight >= 0.7) {
              niceBonus += 0.5;
              niceMatches.push({ skillId: niceId, label: niceNode.label, exact: false });
              break;
            }
          }
        }
      }

      const reqSkillRatio = reqSkills.length > 0 ? requiredScoreSum / reqSkills.length : 0.7;
      const niceRatio = niceSkills.length > 0 ? Math.min(1, niceBonus / niceSkills.length) : 0.5;
      const skillScore = Math.round(reqSkillRatio * 47 + niceRatio * 8);

      const kwReqRatio = reqSkills.length > 0 ? keywordRequiredSum / reqSkills.length : 0.7;
      const keywordOnlySkillScore = Math.round(kwReqRatio * 47);

      const { domIds, projDetails } = this.getEmployeeDomains(emp);
      let domainScore = 6;
      let domainMatched = false;
      let domainProjects: DomainProjectMatch[] = [];
      if (targetDomain) {
        if (domIds.has(targetDomain)) {
          domainMatched = true;
          domainScore = 20;
          domainProjects = projDetails.filter((p) => p.domainId === targetDomain);
        } else {
          domainScore = 4;
        }
      } else {
        domainScore = 14;
      }

      const daysVsTarget = daysBetween(refDate, emp.availabilityDate);
      let availabilityScore = 15;
      if (daysUntilAvail <= 0) availabilityScore = 15;
      else if (daysVsTarget <= 0) availabilityScore = 14;
      else if (daysVsTarget <= 14) availabilityScore = 10;
      else if (daysVsTarget <= 30) availabilityScore = 6;
      else availabilityScore = 2;

      let seniorityScore = 8;
      if (minGrade) {
        const empRank = GRADE_RANK[emp.grade] || 3;
        const minRank = GRADE_RANK[minGrade] || 3;
        if (empRank >= minRank) seniorityScore = 10;
        else if (empRank === minRank - 1) seniorityScore = 6;
        else seniorityScore = 2;
      }

      const totalScore = Math.min(100, skillScore + domainScore + availabilityScore + seniorityScore);
      const keywordTotalScore = Math.min(
        100,
        keywordOnlySkillScore + domainScore + availabilityScore + seniorityScore
      );

      if (totalScore < minScoreFilter) continue;

      const availBadge =
        daysUntilAvail <= 0
          ? "Available now"
          : `Free in ${daysUntilAvail}d (${emp.availabilityDate})`;

      results.push({
        employee: emp,
        totalScore,
        keywordTotalScore,
        graphDiscoveryLift: totalScore - keywordTotalScore,
        discoveredByGraphOnly: exactMatches.length === 0 && adjacentMatches.length > 0,
        breakdown: {
          skillScore,
          domainScore,
          availabilityScore,
          seniorityScore
        },
        exactMatches,
        adjacentMatches,
        niceMatches,
        missingSkills,
        domainMatched,
        domainProjects,
        daysUntilAvail,
        availBadge
      });
    }

    results.sort((a, b) => b.totalScore - a.totalScore || a.daysUntilAvail - b.daysUntilAvail);
    return results;
  }

  public buildMatchSubgraph(
    spec: DemandNode,
    rankedResults: CandidateMatch[],
    limitCandidates = 5,
    focusEmployeeId: string | null = null,
    scope?: RoleAccessScope
  ): Subgraph {
    const nodeMap = new Map<string, AnyGraphNode>();
    const edgeList: GraphEdge[] = [];
    const edgeSeen = new Set<string>();

    const pushNode = (node: AnyGraphNode | undefined, extra: GraphNodeMeta = {}) => {
      if (!node) return;
      if (scope && node.type === "Employee" && !scope.allowedEmployeeIds.has(node.id)) return;
      if (scope && node.type === "Project" && !scope.allowedProjectIds.has(node.id)) return;
      if (!nodeMap.has(node.id)) {
        nodeMap.set(node.id, { ...node, ...extra } as AnyGraphNode);
      } else {
        Object.assign(nodeMap.get(node.id)!, extra);
      }
    };

    const pushEdge = (
      source: string,
      target: string,
      type: string,
      extra: Partial<GraphEdge> = {}
    ) => {
      const key = `${source}->${type}->${target}`;
      if (edgeSeen.has(key)) return;
      edgeSeen.add(key);
      edgeList.push({ id: key, source, target, type, ...extra });
    };

    const rootNode: AnyGraphNode = {
      ...spec,
      isRoot: true
    };
    pushNode(rootNode);

    spec.requiredSkills.forEach((sId) => {
      const sNode = this.nodes.get(sId);
      if (sNode) {
        pushNode(sNode, { isRequired: true });
        pushEdge(spec.id, sId, "REQUIRES_SKILL", { highlight: true });
      }
    });

    if (spec.domain) {
      const domNode = this.nodes.get(spec.domain);
      if (domNode) {
        pushNode(domNode, { isRequired: true });
        pushEdge(spec.id, spec.domain, "FOR_DOMAIN", { highlight: true });
      }
    }

    let selected = rankedResults.slice(0, limitCandidates);
    if (focusEmployeeId && !selected.some((r) => r.employee.id === focusEmployeeId)) {
      const found = rankedResults.find((r) => r.employee.id === focusEmployeeId);
      if (found) selected = selected.concat([found]);
    }

    selected.forEach((res, idx) => {
      const emp = res.employee;
      const isFocused = focusEmployeeId ? emp.id === focusEmployeeId : idx === 0;
      pushNode(emp, {
        matchScore: res.totalScore,
        rank: idx + 1,
        isFocused
      });

      res.exactMatches.forEach((m) => {
        pushNode(this.nodes.get(m.skillId));
        pushEdge(emp.id, m.skillId, "HAS_SKILL", {
          level: m.level,
          highlight: isFocused,
          kind: "exact"
        });
      });

      res.adjacentMatches.forEach((adj) => {
        pushNode(this.nodes.get(adj.employeeSkillId), { isAdjacent: true });
        pushNode(this.nodes.get(adj.requiredSkillId));
        pushEdge(emp.id, adj.employeeSkillId, "HAS_SKILL", {
          level: adj.employeeSkillLevel,
          highlight: isFocused,
          kind: "adjacent"
        });
        adj.steps.forEach((st) => {
          pushNode(this.nodes.get(st.from));
          pushNode(this.nodes.get(st.to));
          pushEdge(st.from, st.to, st.type, {
            highlight: isFocused,
            kind: "bridge"
          });
        });
      });

      res.domainProjects.forEach((dp) => {
        if (scope && !scope.allowedProjectIds.has(dp.projectId)) return;
        pushNode(this.nodes.get(dp.projectId));
        pushNode(this.nodes.get(dp.domainId));
        pushEdge(emp.id, dp.projectId, "WORKED_ON", {
          role: dp.role,
          highlight: isFocused,
          kind: "domain"
        });
        pushEdge(dp.projectId, dp.domainId, "IN_DOMAIN", {
          highlight: isFocused,
          kind: "domain"
        });
      });
    });

    // For Consultants, also surface visible projects in the active role's domain
    if (scope?.hideOtherEngineers && spec.domain) {
      this.projects
        .filter((p) => p.domain === spec.domain && scope.allowedProjectIds.has(p.id))
        .slice(0, 4)
        .forEach((proj) => {
          pushNode(proj);
          pushNode(this.nodes.get(proj.domain));
          pushEdge(proj.id, proj.domain, "IN_DOMAIN", { kind: "domain" });
        });
    }

    return {
      nodes: Array.from(nodeMap.values()),
      edges: edgeList
    };
  }

  public buildEgoSubgraph(
    centerId: string,
    depth = 2,
    scope?: RoleAccessScope
  ): Subgraph {
    const center = this.nodes.get(centerId);
    if (!center) return { nodes: [], edges: [] };
    if (scope && center.type === "Employee" && !scope.allowedEmployeeIds.has(centerId)) {
      return { nodes: [], edges: [] };
    }

    const visited = new Set([centerId]);
    const queue: { id: string; d: number }[] = [{ id: centerId, d: 0 }];
    const nodeMap = new Map<string, AnyGraphNode>([
      [centerId, { ...center, isRoot: true, isFocused: true }]
    ]);
    const edgeList: GraphEdge[] = [];
    const edgeSeen = new Set<string>();

    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.d >= depth) continue;

      const incident = [
        ...(this.outEdges.get(curr.id) || []),
        ...(this.inEdges.get(curr.id) || [])
      ];

      for (const e of incident) {
        const otherId = e.source === curr.id ? e.target : e.source;
        const otherNode = this.nodes.get(otherId);
        if (!otherNode) continue;

        if (scope && otherNode.type === "Employee" && !scope.allowedEmployeeIds.has(otherId)) {
          continue;
        }
        if (scope && otherNode.type === "Project" && !scope.allowedProjectIds.has(otherId)) {
          continue;
        }
        if (scope && otherNode.type === "Demand" && !scope.allowedDemandIds.has(otherId)) {
          continue;
        }

        if (
          curr.d === 1 &&
          (center.type === "Employee" || center.type === "Skill") &&
          otherNode.type === "Employee" &&
          otherId !== centerId
        ) {
          continue;
        }

        if (!nodeMap.has(otherId)) nodeMap.set(otherId, { ...otherNode });
        if (!edgeSeen.has(e.id)) {
          edgeSeen.add(e.id);
          edgeList.push({ ...e, highlight: curr.d === 0 });
        }
        if (!visited.has(otherId)) {
          visited.add(otherId);
          queue.push({ id: otherId, d: curr.d + 1 });
        }
      }
    }

    return {
      nodes: Array.from(nodeMap.values()),
      edges: edgeList
    };
  }

  public addEmployee(empInput: Partial<EmployeeNode> & { label: string }): EmployeeNode {
    const emp: EmployeeNode = {
      id: empInput.id || `emp_custom_${Date.now()}`,
      type: "Employee",
      label: empInput.label,
      role: empInput.role || "Senior Engineer",
      grade: empInput.grade || "Senior",
      location: empInput.location || "Bengaluru",
      availabilityDate: empInput.availabilityDate || this.today,
      utilization: empInput.utilization ?? 0,
      experienceYears: empInput.experienceYears || 5,
      bio: empInput.bio || "",
      skills: empInput.skills || [],
      projects: empInput.projects || [],
      certs: empInput.certs || [],
      isCustom: true
    };
    this.employees.unshift(emp);
    this.rebuildIndex();
    return emp;
  }

  public addDemand(demInput: Partial<DemandNode> & { label: string }): DemandNode {
    const demand: DemandNode = {
      id: demInput.id || `dem_custom_${Date.now()}`,
      type: "Demand",
      label: demInput.label,
      client: demInput.client || "Client Team",
      domain: demInput.domain || null,
      minGrade: demInput.minGrade || "Senior",
      location: demInput.location || "Hybrid / Any",
      targetStartDate: demInput.targetStartDate || "2027-01-05",
      priority: demInput.priority || "High",
      description: demInput.description || "",
      requiredSkills: demInput.requiredSkills || [],
      niceToHaveSkills: demInput.niceToHaveSkills || [],
      isCustom: true
    };
    this.demands.unshift(demand);
    this.rebuildIndex();
    return demand;
  }

  public getInsights(scope?: RoleAccessScope): GraphInsights {
    let benchNow = 0;
    let rolling30 = 0;
    let bookedLong = 0;

    const employees = scope ? scope.visibleEmployees : this.employees;
    const demands = scope ? scope.visibleDemands : this.demands;

    const skillSupply = new Map<string, number>();
    this.skills.forEach((s) => skillSupply.set(s.id, 0));

    employees.forEach((e) => {
      const d = daysBetween(this.today, e.availabilityDate);
      if (d <= 0) benchNow++;
      else if (d <= 30) rolling30++;
      else bookedLong++;

      e.skills.forEach((s) => {
        skillSupply.set(s.id, (skillSupply.get(s.id) || 0) + 1);
      });
    });

    const skillDemand = new Map<string, number>();
    demands.forEach((dem) => {
      dem.requiredSkills.forEach((sId) => {
        skillDemand.set(sId, (skillDemand.get(sId) || 0) + 1);
      });
    });

    const gapRows: SkillGapRow[] = [];
    skillDemand.forEach((demCount, sId) => {
      const sNode = this.nodes.get(sId);
      const supplyCount = skillSupply.get(sId) || 0;
      const adjacentHolders = new Set<string>();
      employees.forEach((emp) => {
        if (emp.skills.some((s) => s.id === sId)) return;
        const hasAdj = emp.skills.some((s) => {
          const b = this.findSkillBridge(s.id, sId, 1);
          return b && b.weight >= 0.7;
        });
        if (hasAdj) adjacentHolders.add(emp.id);
      });

      gapRows.push({
        skillId: sId,
        label: sNode ? sNode.label : sId,
        demandCount: demCount,
        directSupply: supplyCount,
        adjacentSupply: adjacentHolders.size
      });
    });

    gapRows.sort(
      (a, b) => b.demandCount - a.directSupply - (a.demandCount - a.directSupply)
    );

    let keywordQualifiedTotal = 0;
    let graphQualifiedTotal = 0;
    demands.forEach((dem) => {
      const ranked = this.scoreCandidates(dem, {
        includeAdjacent: true,
        allowedEmployeeIds: scope?.allowedEmployeeIds
      });
      ranked.forEach((r) => {
        if (r.totalScore >= 65) graphQualifiedTotal++;
        if (r.keywordTotalScore >= 65) keywordQualifiedTotal++;
      });
    });

    return {
      benchNow,
      rolling30,
      bookedLong,
      gapRows: gapRows.slice(0, 8),
      keywordQualifiedTotal,
      graphQualifiedTotal,
      graphLiftPct:
        keywordQualifiedTotal > 0
          ? Math.round(
              ((graphQualifiedTotal - keywordQualifiedTotal) / keywordQualifiedTotal) * 100
            )
          : 0
    };
  }
}
