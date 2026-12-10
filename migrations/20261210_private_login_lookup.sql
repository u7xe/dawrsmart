-- Close the public CNIE-disclosure endpoint. Login lookup now happens only
-- inside the login Edge Function and never returns an internal Auth email.
revoke all on function public.login_email(text, text) from public;
revoke all on function public.login_email(text, text) from anon;
revoke all on function public.login_email(text, text) from authenticated;
drop function if exists public.login_email(text, text);
