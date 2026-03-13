# Design Guardrail Checklist
**Design ID:** [DES-XXX]
**For Requirement:** [REQ-XXX]
**Created:** [Date]
## Part 1: Documentation Check
- [ ] **Architecture**
- Architecture diagram present (visual or ASCII)
- Components clearly labeled
- Data flow shown
- External dependencies marked
- [ ] **Data Models**
- Database schema defined
- Data types specified
- Relationships documented
- Indexes identified
- [ ] **Interfaces**
- API endpoints defined (method, path, payload)
- Request/response formats specified
- Error responses documented
- Authentication/authorization noted
## Part 2: Quality Check
- [ ] **Scalability**
- Expected load specified (users, requests/sec)
- Scaling strategy defined (horizontal/vertical)
- Bottlenecks identified
- Caching strategy (if applicable)
- [ ] **Performance**
- Response time targets set
- Database query optimization considered
- Async operations identified
- Resource limits defined
- [ ] **Maintainability**
- Design patterns used (and justified)
- Code organization clear
- Separation of concerns
- Testing strategy outlined
## Part 3: Safety Check
- [ ] **Resilience**
- Error handling strategy defined
- Retry/timeout logic specified
- Circuit breakers for external calls
- Graceful degradation plan
- [ ] **Security**
- Authentication method specified
- Authorization rules defined
- Input validation strategy
- Sensitive data handling (encryption, hashing)
- [ ] **Data Integrity**
- Transaction boundaries defined
- Consistency guarantees specified
- Backup/recovery strategy
- Data migration plan (if applicable)
## Auto-Fail Conditions
- ❌ No architecture diagram or description
- ❌ Database choice not justified
- ❌ No error handling strategy
- ❌ Security not addressed
- ❌ Single point of failure with no mitigation
## Pass/Fail
**Status:** [ ] PASS [ ] FAIL
**Issues Found:**
**Revision Needed:** [ ] Yes [ ] No