# Quote form direct-send setup (one-time, Cloudflare dashboard)

The form now POSTs to `/api/quote` (Worker `src/index.js`), which emails
`tadmelbconstruction@gmail.com` from `quotes@tadmelb.com.au` using Cloudflare's
`send_email` binding. No API key/secret is needed, but Cloudflare requires:

1. **Verify the Worker name**: `wrangler.jsonc` assumes the existing Worker is
   named `tadmelb-website`. In Cloudflare dashboard > Workers & Pages, check the
   exact name serving tadmelb.com.au and edit `wrangler.jsonc` if it differs —
   a mismatch makes the build fail / deploy to the wrong Worker.
2. **Enable Email Routing** for tadmelb.com.au: dashboard > tadmelb.com.au >
   Email > Email Routing > Enable (Cloudflare adds the MX/SPF records).
   (Alternatively onboard the domain under Compute > Email Service > Email Sending.)
3. **Verify the destination inbox**: Email Routing > Destination Addresses >
   add `tadmelbconstruction@gmail.com`, then click the verification link sent
   to that Gmail inbox. On the Workers Free plan the Worker may only send to
   verified destination addresses — which is exactly this use case.
4. Merge this branch to `main`; Workers Builds runs `npx wrangler deploy`.
5. Test: submit the form on tadmelb.com.au and confirm the email arrives in
   Gmail (check Spam/Promotions first time, mark "Not spam" if needed).

Until steps 2–3 are done, `/api/quote` returns an error and the form shows the
call/email fallback — enquiries are not silently lost, but direct send will
not work. The mailto link remains on the page as a fallback.
