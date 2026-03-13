# Requirements Guardrail Checklist
**Requirement ID:** [REQ-XXX]
**Created:** [Date]
**Author:** [Name]
## Part 1: Format Check
- [ ] **User Story Format**
- Uses "As a [role], I want [feature], so that [benefit]"
- Role is specific (not generic "user")
- Feature describes capability, not implementation
- Benefit explains business value
- [ ] **Structure**
- Has clear title/summary
- Includes acceptance criteria section
- Has priority/severity marked
## Part 2: Quality Check
- [ ] **Acceptance Criteria (2-5 required)**
- Each criterion is testable (clear pass/fail)
- Covers happy path scenarios
- Includes edge cases or error conditions
- No implementation details
- [ ] **Metrics & Targets**
- Performance targets quantified (e.g., <100ms, not "fast")
- Scalability needs specified (e.g., "1000 concurrent users")
- Availability targets defined (e.g., 99.9% uptime)
- [ ] **Clarity**
- No vague terms: "fast", "easy", "simple", "robust", "scalable"
- Technical terms are defined
- Assumptions documented
## Part 3: Completeness Check
- [ ] **Dependencies**
- Dependencies on other requirements identified
- External dependencies (e.g., third-party services) noted
- Technical prerequisites noted
- [ ] **Constraints**
- Security requirements specified
- Privacy/compliance needs addressed
- Browser/platform compatibility defined
- [ ] **Success Criteria**
- Clear definition of "done"
- Metrics for measuring success
- User impact measurable
## Auto-Fail Conditions
If ANY of these are true, requirement must be revised:
- ❌ No acceptance criteria
- ❌ Vague performance terms without numbers
- ❌ Implementation details in requirement
- ❌ No identifiable user benefit
- ❌ Conflicts with existing requirements
## Pass/Fail
**Status:** [ ] PASS [ ] FAIL
**Issues Found:**
**Revision Needed:** [ ] Yes [ ] No