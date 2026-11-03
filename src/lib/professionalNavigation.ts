export const panelProfessionalsPath = "/painel/profissionais";

export function getProfessionalProfilePath(
  workerId: string,
  pathname: string,
): string {
  const encodedWorkerId = encodeURIComponent(workerId);
  const isPanelContext = pathname === "/painel" || pathname.startsWith("/painel/");

  return isPanelContext
    ? `${panelProfessionalsPath}/${encodedWorkerId}`
    : `/trabalhador/${encodedWorkerId}`;
}
