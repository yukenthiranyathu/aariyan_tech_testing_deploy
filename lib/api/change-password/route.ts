// pages/api/change-password.js
import { supabase } from "../../supabaseClient";

export default async function handler(req: any, res: any) {
  if (req.method === "POST") {
    try {
      const { userEmail, userId, currentPassword, newPassword } = req.body;

      // First verify current password by signing in
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: userEmail, // You'll need to get the user's email first
          password: currentPassword,
        });

      if (signInError) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw new Error("Failed to update password");
      }

      res.status(200).json({ message: "Password updated successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
