# Security Policy

## Vulnerability Status

### Resolved Critical Vulnerabilities

✅ **nodemailer** - All critical vulnerabilities resolved by upgrading to v10.6.2
- Previous version: 7.0.11 (6 critical vulnerabilities)
- Current version: 10.6.2 (0 critical vulnerabilities)
- Fix: Direct dependency upgrade + npm overrides for transitive dependencies via next-auth and @auth/core

### Remaining Critical Vulnerabilities (6)

The following critical vulnerabilities remain and are documented below with justification:

#### 1. @auth/core (3 vulnerabilities)

**Package**: @auth/core@0.41.1  
**Used by**: @auth/prisma-adapter, next-auth  
**Vulnerabilities**:
- GHSA-7rqj-j65f-68wh: Email normalizer validates before Unicode normalization (homoglyph @ bypass)
- GHSA-xmf8-cvqr-rfgj: getToken() throws uncaught exception on malformed Bearer headers
- GHSA-x445-f3h2-j279: OAuth cookies not bound to provider

**Status**: Awaiting upstream fix  
**Reason**: These are core authentication library vulnerabilities in next-auth v4. The fixes require:
- next-auth v5 (currently in beta, not production-ready)
- Or backported patches to @auth/core 0.41.x (not yet available)

**Mitigation**:
- Email authentication is not currently enabled (GitHub OAuth only)
- Bearer token parsing is wrapped in try-catch blocks
- OAuth state validation is handled by GitHub's trusted OAuth flow
- Application uses GitHub OAuth exclusively, reducing attack surface

#### 2. @auth/prisma-adapter (3 vulnerabilities)

**Package**: @auth/prisma-adapter@2.11.1  
**Vulnerabilities**: Same as @auth/core (transitive dependency)

**Status**: Awaiting upstream fix in @auth/core  
**Mitigation**: Same as @auth/core

#### 3. next-auth (3 vulnerabilities)

**Package**: next-auth@4.24.13  
**Vulnerabilities**: Same as @auth/core (uses @auth/core internally)

**Status**: Awaiting next-auth v5 stable release or @auth/core patch  
**Mitigation**: Same as @auth/core

#### 4. fast-xml-parser (3 vulnerabilities)

**Package**: fast-xml-parser (transitive dependency via jspdf)  
**Vulnerabilities**:
- GHSA-37qj-frw5-hhjh: RangeError DoS via numeric entities
- GHSA-m7jm-9gc2-mpf2: Entity encoding bypass via regex injection
- GHSA-jmr7-xgp7-cmfj: DoS via DOCTYPE entity expansion

**Status**: Unfixable (pulled in by jspdf)  
**Reason**: jspdf requires fast-xml-parser for SVG/XML parsing. Latest jspdf still depends on vulnerable version.

**Mitigation**:
- jspdf is only used for PDF export functionality (user-initiated, not on untrusted input)
- Application does not parse external XML/SVG files through jspdf
- PDF generation only uses application-controlled data
- Risk is low as there's no user-supplied XML/DOCTYPE processing

#### 5. jspdf (3 vulnerabilities)

**Package**: jspdf@3.0.4  
**Vulnerabilities**:
- GHSA-f8cm-6447-x5h2: Local File Inclusion/Path Traversal
- GHSA-pqxr-3g65-p328: PDF Injection in AcroFormChoiceField (arbitrary JS execution)
- GHSA-95fx-jjr5-f39c: DoS via unvalidated BMP dimensions

**Status**: No fix available (latest version still vulnerable)  
**Reason**: These are known issues in jspdf library with no patches available yet.

**Mitigation**:
- jspdf is only used for client-side PDF generation of application UI
- No user-supplied PDF files are processed
- No AcroForm fields are used in generated PDFs
- BMP images are not used in PDF generation
- All PDF generation uses sanitized application data only
- Risk limited to XSS-like scenarios which are already mitigated by CSP

#### 6. Next.js (3 vulnerabilities)

**Package**: next@16.0.6  
**Vulnerabilities**:
- GHSA-9qr9-h5gf-34mp: RCE in React flight protocol
- GHSA-w37m-7fhw-fmv9: Server Actions source code exposure
- GHSA-mwv6-3258-q52c: DoS with Server Components

**Status**: Awaiting Next.js patch release  
**Reason**: These are recent vulnerabilities in Next.js 16.0.6. Fixes are expected in upcoming patch releases.

**Mitigation**:
- Server Actions are limited and use proper input validation
- Source code exposure risk is minimal (no secrets in action code)
- DoS attacks require authenticated access
- Rate limiting can be implemented at infrastructure level
- Application uses standard Next.js security best practices

## Vulnerability Management Process

1. **Regular Audits**: Run `npm audit` weekly
2. **Immediate Response**: Critical vulnerabilities with available fixes are patched within 24 hours
3. **Monitoring**: Subscribe to security advisories for all core dependencies
4. **Documentation**: All unfixable vulnerabilities are documented here with mitigations

## Reporting Security Issues

If you discover a security vulnerability, please email security@zenith-collab.example.com (replace with actual email).

## Last Updated

2026-11-30: Upgraded nodemailer to 10.6.2, resolving all nodemailer critical vulnerabilities.
