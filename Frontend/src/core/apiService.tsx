import { baseUrl } from "../shared/backendConnect";
import type { AuthRequest, AuthResponse, ShortenRequest } from "./interfaces";

const readJsonSafely = async (response: Response) => {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const loginService = async (
  authRequest: AuthRequest, 
  navigate: any) => {
  try {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(authRequest),
    });

    const data = await readJsonSafely(response);

    if (!response.ok) {
      console.error("Login failed:", data);
      if (data && data.message === "User not found") {
        alert(`Login failed: ${data.message}`);
        navigate("/register");
      } else {
        alert(`Login failed: ${data?.message ?? "Invalid credentials"}`);
      }
      return;
    }
    console.log(data);
    console.log("Login successful!");
    alert("Login successful!");
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);
    setTimeout(() => {
      navigate("/home");
    }, 1000);
  } catch (error) {
    console.error("Error occurred while logging in:", error);
  }
};

export const registerService = async (
  authRequest: AuthRequest, 
  navigate: any) => {
  try {
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(authRequest),
    });

    const data = await readJsonSafely(response);

    if (!response.ok) {
      console.error("Registration failed:", data);
      if (data && data.message === "Username already exists") {
        alert(
          `Registration failed: ${data.message} \nPlease choose a different username.`,
        );
      } else {
        alert(`Registration failed: ${data?.message ?? "Request failed"}`);
      }
      return;
    }
    console.log(data);
    console.log("Registration successful!");
    alert(
      "Registration successful!\nYou can now log in with your credentials.",
    );
    setTimeout(() => {
      navigate("/login");
    }, 1000);
  } catch (error) {
    console.error("Error occurred while registering:", error);
  }
};

export const getUserUrlsService = async (username : string) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${baseUrl}/links/${username}`, {
      method: "GET", 
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
    const data = await readJsonSafely(response);
    if(!response.ok) {
      console.error("Failed to fetch user URLs:", data);
      alert(`Failed to fetch user URLs: ${data?.message ?? "Request failed"}`);
      return [];
    }
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error occurred while fetching user URLs:", error);
    return [];
  }
}

export const createShortUrl = async( shortenRequest : ShortenRequest ) => {
  try {
    const token = localStorage.getItem("token");
    if(shortenRequest.originalUrl.trim() === "") {
      alert("Please enter a valid URL.");
      return;
    }
    const response = await fetch(`${baseUrl}/links/shorten`, {
      method: "POST", 
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(shortenRequest),
    });
    const data = await readJsonSafely(response);
    if (!response.ok) {
      console.error("Failed to create short URL:", data);
      alert(`Failed to create short URL: ${data?.message ?? "Request failed"}`);
      return null;
    }
    return data;
  } catch (error) {
    console.error("Error occurred while creating short URL:", error);
    return null;
  }
}

export const deleteShortUrl = async (shortCode: string, username: string) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`${baseUrl}/links/${username}/${shortCode}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }); 
    if (!response.ok) {
      const data = await readJsonSafely(response);
      console.error("Failed to delete short URL:", data);
      alert(`Failed to delete short URL: ${data?.message ?? "Request failed"}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error occurred while deleting short URL:", error);
    return false;
  }
}