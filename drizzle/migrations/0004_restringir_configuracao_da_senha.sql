REVOKE EXECUTE ON FUNCTION public.equipe_definir_senha(text,boolean) FROM anon;
REVOKE EXECUTE ON FUNCTION public.equipe_avisar() FROM anon,authenticated;
REVOKE ALL ON public.equipe_acesso,public.equipe_sessoes FROM anon,authenticated;