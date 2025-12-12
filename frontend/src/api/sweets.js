import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

export const getAllSweets = async () => {
  const response = await axios.get(`${API_URL}/sweets`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const searchSweets = async (filters) => {
  const params = new URLSearchParams();
  if (filters.name) params.append('name', filters.name);
  if (filters.category) params.append('category', filters.category);
  if (filters.min_price) params.append('min_price', filters.min_price);
  if (filters.max_price) params.append('max_price', filters.max_price);
  
  const response = await axios.get(`${API_URL}/sweets/search?${params}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const createSweet = async (sweetData) => {
  const response = await axios.post(`${API_URL}/sweets`, sweetData, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const updateSweet = async (id, sweetData) => {
  const response = await axios.put(`${API_URL}/sweets/${id}`, sweetData, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const deleteSweet = async (id) => {
  const response = await axios.delete(`${API_URL}/sweets/${id}`, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const purchaseSweet = async (id, quantity) => {
  const response = await axios.post(`${API_URL}/sweets/${id}/purchase`, { quantity }, {
    headers: getAuthHeader()
  });
  return response.data;
};

export const restockSweet = async (id, quantity) => {
  const response = await axios.post(`${API_URL}/sweets/${id}/restock`, { quantity }, {
    headers: getAuthHeader()
  });
  return response.data;
};
