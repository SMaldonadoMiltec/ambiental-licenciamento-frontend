import { api } from '@services/api'

export async function sendEnterpriseGeo(enterpriseId: number, wkt: string, epsg: number): Promise<string> {
  const response = await api.post<{ mapaUrl: string }>(
    `/enterprisewizard/${enterpriseId}/geo`,
    { wkt, epsg },
  )
  return response.data.mapaUrl
}

export async function sendActivityGeo(
  enterpriseId: number,
  activityId: number,
  activityName: string,
  wkt: string,
  epsg: number,
): Promise<string> {
  const response = await api.post<{ mapaUrl: string }>(
    `/enterprisewizard/${enterpriseId}/geo/atividade`,
    { activityId, activityName, wkt, epsg },
  )
  return response.data.mapaUrl
}

export async function sendPropertyGeo(propertyId: number, wkt: string, epsg: number): Promise<string> {
  const response = await api.post<{ mapaUrl: string }>(
    `/property/${propertyId}/geo`,
    { wkt, epsg },
  )
  return response.data.mapaUrl
}
