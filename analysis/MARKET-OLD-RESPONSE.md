# Old catalogue response handling

**CONFIRMED:** the earlier client only filtered `s.verified` and treated zero results as an empty verified catalogue or a search miss. The requested compatibility message was absent.

It now treats any row without boolean verification metadata as an updating catalogue, shows exactly “Market data is updating, try again soon” with Retry, and makes no instruments selectable until a compatible response arrives. Explicit `verified: false` is legitimate metadata and is not an outdated response. Empty arrays remain a distinct empty catalogue; fetch failures remain a load-failure state.

Eight offline tests pass, including rendering the actual notice component with an old NVDA fixture without `verified`, mixed metadata, malformed metadata and case/company-name searches. Retry is wired to the existing catalogue fetch callback.

**BLOCKED:** authenticated deployed old/new response behavior and a real Retry request remain unobserved. The failed CLI migration check and invalid module-only capture do not prove the backend's deployed state.
