import { API_SECRET, BASE_API_URL } from "./constants.js";
import { fetch } from "undici";

const create = ({ name, json }) => {
  const headers = {
    "Content-Type": "application/json",
    Authorization: API_SECRET,
  };

  if (json) {
    fetch(
      `${BASE_API_URL}/documents/${name}?format=json`,
      { 
	headers,
	body: JSON.stringify(json),
      }
    );
  } else {
    http.post(`${BASE_API_URL}/documents/${name}`, null, { headers });
  }
};

const delete_ = ({ name }) => {
  fetch(`${BASE_API_URL}/documents/${name}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: API_SECRET,
    },
  });
};

export const documents = {
  create,
  delete: delete_,
};
