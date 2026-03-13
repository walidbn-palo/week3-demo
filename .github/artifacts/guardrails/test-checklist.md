# Test Quality Guardrail Checklist
**Test File:** [path/to/test_file]
**Code Under Test:** [path/to/source]
**Date:** [Date]
## Part 1: Coverage Check
- [ ] **Coverage Metrics**
- Line coverage >80%
- Branch coverage >70%
- Critical paths 100% covered
- Run: `npm test -- --coverage` or `pytest --cov`
- [ ] **Test Types**
- Unit tests for all functions
- Integration tests for APIs/database
- Edge case tests (null, empty, boundary)
- Error path tests (exceptions, failures)
## Part 2: Test Quality
- [ ] **Test Names**
- Format: test_[function]_[scenario]_[expected]
- Descriptive (no test1, test2)
- Clear what's being tested
- [ ] **Test Independence**
- Tests can run in any order
- No shared state between tests
- Each test has setup/teardown
- No reliance on external state
- [ ] **Assertions**
- One logical assertion per test
- Assertions are specific (not just "truthy")
- Error messages are helpful
- No commented-out assertions
## Part 3: Test Maintainability
- [ ] **Test Data**
- Uses fixtures/factories (not hardcoded)
- Test data is realistic
- No magic numbers (define constants)
- [ ] **Test Structure**
- Follows Arrange-Act-Assert pattern
- Setup is clear
- Teardown cleans up resources
- [ ] **Performance**
- Tests run in <5 seconds (unit tests)
- No unnecessary waits/sleeps
- Mocks used for slow operations (DB, API)
## Part 4: Test Scenarios
- [ ] **Happy Path**
- Normal inputs tested
- Expected outputs verified
- Common use cases covered
- [ ] **Edge Cases**
- Empty inputs (null, "", [], {})
- Boundary values (min, max)
- Large inputs (stress test)
- [ ] **Error Cases**
- Invalid inputs
- Exceptions thrown correctly
- Error messages appropriate
## Auto-Fail Conditions
- ❌ Coverage <80% for new code
- ❌ Tests depend on each other (order matters)
- ❌ Skipped tests without documented reason
- ❌ Tests take >10 seconds to run
- ❌ No tests for critical business logic
## Pass/Fail
**Status:** [ ] PASS [ ] FAIL
**Coverage:** [X]%
**Issues Found:**
**Action Required:** [ ] Add Tests [ ] Fix Flaky Tests [ ] Improve Coverage