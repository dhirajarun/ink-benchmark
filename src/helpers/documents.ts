import { fetch } from "undici";
import { API_SECRET, BASE_API_URL } from "./constants";

const create = async ({ name, json }: { name: string; json?: any }) => {
  if (json) {
    await fetch(`${BASE_API_URL}/documents/${name}?format=json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: API_SECRET,
      },
      body: JSON.stringify(json),
    });
  } else {
    await fetch(`${BASE_API_URL}/documents/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: API_SECRET,
      },
    });
  }
};

const delete_ = async ({ name }: { name: string }) => {
  await fetch(`${BASE_API_URL}/documents/${name}`, {
    method: "DELETE",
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
