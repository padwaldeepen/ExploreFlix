import { useQuery } from '@tanstack/react-query';
import {
  fetchCatalogPage,
  fetchHomeFeed,
  fetchMediaDetailsById,
  searchAllMedia,
} from '../services/mediaService';
import { CatalogFilters, MediaType } from '../types/media';

export const useHomeFeedQuery = () =>
  useQuery({
    queryKey: ['home-feed'],
    queryFn: fetchHomeFeed,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });

export const useCatalogQuery = (filters: CatalogFilters) =>
  useQuery({
    queryKey: ['catalog', filters],
    queryFn: () => fetchCatalogPage(filters),
    staleTime: 1000 * 60 * 5,
    placeholderData: (previous) => previous,
  });

export const useGlobalSearchQuery = (query: string) =>
  useQuery({
    queryKey: ['global-search', query],
    queryFn: () => searchAllMedia(query),
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
  });

export const useMediaDetailsQuery = (mediaType: MediaType | undefined, id: string | undefined) =>
  useQuery({
    queryKey: ['media-details', mediaType, id],
    queryFn: () => fetchMediaDetailsById(mediaType!, id!),
    enabled: Boolean(mediaType && id),
    staleTime: 1000 * 60 * 15,
  });
