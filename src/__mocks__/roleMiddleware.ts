export const authorizeRoles = (...roles: string[]) => {
  return (req: any, res: any, next: any) => {
    return next(); 
  };
};
