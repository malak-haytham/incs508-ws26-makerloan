/** Shape of an item returned by GET /api/catalog (F6). */
export interface CatalogItem {
  _id: string;
  name: string;
  category: string;
  canLeaveMakerspace: boolean;
  requiresSafetyBriefing: boolean;
  status: string;
  location?: string;
  updatedAt?: string | null;
}

export interface AvailabilitySearchSnapshot {
  items: Pick<CatalogItem, '_id' | 'updatedAt'>[];
  observedAt: string;
}