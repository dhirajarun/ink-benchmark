import http from "k6/http";
import { API_SECRET, BASE_API_URL } from "./constants.js";

const create = ({ name, json }) => {
  const headers = {
    "Content-Type": "application/json",
    Authorization: API_SECRET,
  };

  if (json) {
    const response = http.post(
      `${BASE_API_URL}/documents/${name}?format=json`,
      JSON.stringify(json),
      { headers }
    );

    // if (response.status !== 200 && response.status !== 201) {
    //   console.error(`Failed to create document ${name}: ${response.status} - ${response.body.toString()}`);
    // }
  } else {
    const response = http.post(`${BASE_API_URL}/documents/${name}`, null, { headers });

    // if (response.status !== 200 && response.status !== 201) {
    //   console.error(`Failed to create document ${name}: ${response.status} - ${response.body.toString()}`);
    // }
  }
};

const delete_ = ({ name }) => {
  const response = http.del(`${BASE_API_URL}/documents/${name}`, null,
    {
    headers: {
      "Content-Type": "application/json",
      Authorization: API_SECRET,
    },
  });

  if (response.status !== 200 && response.status !== 204) {
    console.error(`Failed to delete document ${name}: ${response.status} - ${response.body.toString()}`);
  }
};

export const documents = {
  create,
  delete: delete_,
};

