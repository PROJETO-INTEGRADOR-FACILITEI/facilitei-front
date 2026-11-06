export const panelProfessionalsPath = "/painel/profissionais";
export const professionalPostRegistrationPath = "/painel";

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
