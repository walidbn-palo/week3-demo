# Code Quality Guardrail Checklist
**File/Module:** [path/to/file]
**Author:** [Name]
**Date:** [Date]
## Part 1: Automated Checks
- [ ] **Linting**
- Passes linter with 0 errors (ESLint/Pylint/Ruff)
- Passes formatter check (Prettier/Black)
- No linter warnings (or justified exceptions)
- [ ] **Security Scanning**
- No hardcoded secrets (passwords, API keys, tokens)
- No SQL injection vulnerabilities
- Input validation for all user inputs
- Passes security scanner (Bandit/Semgrep)
- [ ] **Build/Compile**
- Compiles without errors
- No type errors (TypeScript/mypy)
- Dependencies resolve correctly
## Part 2: Code Structure
- [ ] **Function Size**
- Functions <50 lines
- Single responsibility per function
- Nested depth <4 levels
- [ ] **File Size**
- Files <500 lines
- Logical grouping (related functions together)
- Clear module organization
- [ ] **Naming**
- Variables are descriptive (no x, y, tmp, data)
- Functions/methods are verbs (get, create, update, validate)
- Classes/types are nouns (User, Product, Configuration)
- Constants are UPPER_CASE
## Part 3: Documentation
- [ ] **Docstrings/Comments**
- All public functions have docstrings
- Complex logic has explanatory comments
- No commented-out code
- TODOs have ticket references
- [ ] **Type Hints**
- Function parameters typed (TypeScript/Python 3.5+)
- Return types specified
- Complex types defined (interfaces/classes)
## Part 4: Error Handling
- [ ] **Exception Handling**
- Try/catch for external calls (API, DB, file I/O)
- Specific exceptions caught (not bare except)
- Errors logged with context
- User-friendly error messages
- [ ] **Input Validation**
- All user inputs validated
- Type checking for function arguments
- Boundary checks (min/max, length)
- Sanitization for SQL/HTML/URLs
## Auto-Fail Conditions
- ❌ Hardcoded password, API key, or secret
- ❌ SQL injection vulnerability
- ❌ No input validation for user data
- ❌ Linter errors present
- ❌ Function >100 lines without refactoring plan
## Pass/Fail
**Status:** [ ] PASS [ ] FAIL
**Issues Found:**
**Action Required:** [ ] Refactor [ ] Fix [ ] Document Exception
