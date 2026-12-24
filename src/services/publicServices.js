import { CATALOG_COLLECTIONS } from '../components/catalog/catalogRegistry';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import { fetchAdminServiceById, mapApiServiceToCard } from './adminServices';
import { POSTED_MEDIA_DEFAULT_IMAGE } from './postedMediaStore';

const PUBLIC_SERVICES_PAGE_SIZE = 50;
const CATALOG_PATH_BY_TITLE = Object.fromEntries(
  CATALOG_COLLECTIONS.map((collection) => [collection.title, collection.path]),
);

let publicServicesCache = null;
let publicServicesRequest = null;

const toPriceNumber = (value) => {
  const price = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(price) ? price : 0;
};

export const mapApiServiceToCatalogService = (service) => {
  const card =
    service?.shortDescription || service?.category?.id
      ? mapApiServiceToCard(service)
      : service;

  if (!card?.id) {
    return null;
  }

  const catalogTitle = card.catalogTitle || '';

  return {
    ...card,
    price: toPriceNumber(card.standardPrice || card.price),
    image: card.bannerUrl || card.image || POSTED_MEDIA_DEFAULT_IMAGE,
    catalogPath: CATALOG_PATH_BY_TITLE[catalogTitle] || '',
    isPosted: true,
  };
};

const fetchPublicServicesPage = async (page) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.SERVICES.LIST, {
    params: { page, limit: PUBLIC_SERVICES_PAGE_SIZE },
  });

  if (error) {
    return { services: [], total: 0, error };
  }

  const services = (Array.isArray(data?.services) ? data.services : [])
    .map(mapApiServiceToCatalogService)
    .filter(Boolean);

  return {
    services,
    total: Number(data?.total) || services.length,
    error: null,
  };
};

export const fetchAllPublicServices = async () => {
  if (publicServicesCache) {
    return { services: publicServicesCache, error: null };
  }

  if (publicServicesRequest) {
    return publicServicesRequest;
  }

  publicServicesRequest = (async () => {
    const firstPage = await fetchPublicServicesPage(1);

    if (firstPage.error) {
      publicServicesRequest = null;
      return { services: [], error: firstPage.error };
    }

    const pageCount = Math.max(Math.ceil(firstPage.total / PUBLIC_SERVICES_PAGE_SIZE), 1);
    const remainingPages = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, index) => fetchPublicServicesPage(index + 2)),
    );
    const failedPage = remainingPages.find((page) => page.error);

    if (failedPage) {
      publicServicesRequest = null;
      return { services: [], error: failedPage.error };
    }

    const services = [firstPage, ...remainingPages].flatMap((page) => page.services);
    publicServicesCache = services;
    publicServicesRequest = null;

    return { services, error: null };
  })();

  return publicServicesRequest;
};

export const fetchPublicServiceDetails = async (serviceId) => {
  if (!serviceId) {
    return { details: null, error: { message: 'Missing service id' } };
  }

  const result = await fetchAdminServiceById(serviceId);

  if (result.error || !result.details?.service) {
    return { details: null, error: result.error };
  }

  const catalogService = mapApiServiceToCatalogService(result.details.service);

  return {
    details: {
      ...result.details,
      service: catalogService,
    },
    error: null,
  };
};
