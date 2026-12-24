import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

export const mapApiStatusToStatusId = (status) => {
  const normalized = String(status || '').toUpperCase();
  return normalized === 'ACTIVE' ? 'active' : 'suspend';
};

export const mapStatusIdToApiStatus = (statusId) => {
  const normalized = String(statusId || '').toLowerCase();
  return normalized === 'active' ? 'ACTIVE' : 'SUSPENDED';
};

export const mapApiUserToCustomer = (user) => {
  if (!user) {
    return null;
  }

  const revenueRaw = user.revenue ?? user.totalBookingsPrice ?? 0;
  const revenue = Number(revenueRaw);
  const bookingsRaw = user.bookingCount ?? user.bookingsCount ?? 0;

  return {
    id: user.id,
    name: String(user.fullName || user.name || '').trim(),
    phone: user.phone || '',
    email: user.email || '',
    address: user.address || '',
    avatarUrl: user.avatarUrl || null,
    totalBookingsPrice: Number.isFinite(revenue) ? revenue : 0,
    bookingsCount: Number(bookingsRaw) || 0,
    statusId: mapApiStatusToStatusId(user.status),
    role: user.role || '',
    createdAt: user.createdAt || null,
  };
};

export const fetchAdminCustomers = async ({ page = 1, limit = 20 } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.USERS.LIST, {
    params: { page, limit },
  });

  if (error) {
    return { customers: [], total: 0, page, limit, error };
  }

  const users = Array.isArray(data?.users) ? data.users : [];
  const customers = users.map(mapApiUserToCustomer).filter(Boolean);

  return {
    customers,
    total: Number(data?.total) || customers.length,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    error: null,
  };
};

export const fetchAdminCustomerById = async (userId) => {
  if (!userId) {
    return { customer: null, error: { message: 'Missing user id' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.USERS.BY_ID(userId));

  if (error) {
    return { customer: null, error };
  }

  return {
    customer: mapApiUserToCustomer(data?.user ?? null),
    error: null,
  };
};

export const updateAdminCustomerStatus = async (userId, statusId) => {
  if (!userId) {
    return { customer: null, error: { message: 'Missing user id' } };
  }

  const { data, error } = await httpMethods.patch(API_ENDPOINTS.USERS.STATUS(userId), {
    status: mapStatusIdToApiStatus(statusId),
  });

  if (error) {
    return { customer: null, error };
  }

  const user = data?.user ?? null;

  return {
    customer: user
      ? mapApiUserToCustomer(user)
      : mapApiUserToCustomer({ id: userId, status: mapStatusIdToApiStatus(statusId) }),
    error: null,
  };
};

export const deleteAdminCustomer = async (userId) => {
  if (!userId) {
    return { error: { message: 'Missing user id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.USERS.DELETE(userId));

  if (error) {
    return { error };
  }

  return { error: null };
};
