import { MailtrapClient } from "mailtrap"; // ✅ Correct import
import dotenv from "dotenv";

dotenv.config();

export const mailtrapClient = new MailtrapClient({
  endpoint: process.env.MAILTRAPENDPOINT,
  token:process.env.MAILTRAPTOKEN,
});

export const sender = {
  email: "hello@demomailtrap.co", // must be verified/sandbox
  name: "Abhay Suneriya",
};


