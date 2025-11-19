export const authenticateUser = (req: any, res: any, next: any) => {
  req.user = { id: "testuserid", role: "admin" };
  next();
};