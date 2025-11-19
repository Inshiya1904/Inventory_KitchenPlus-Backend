import { Request, Response, NextFunction } from "express";
// ⬇️ notice the .ts to bypass jest moduleNameMapper
import { authorizeRoles } from "../middleware/roleMiddleware";
import Permission from "../models/permissionModel";

jest.mock("../models/permissionModel");

const mockPermissionFindOne = Permission.findOne as jest.Mock;
const mockPermissionCreate = Permission.create as jest.Mock;

const createMockReqRes = (user: any, originalUrl = "/api/inventory/delete") => {
  const req = {
    originalUrl,
    user,
  } as unknown as Request;

  const resJson = jest.fn();
  const resStatus = jest.fn(() => ({
    json: resJson,
  }));

  const res = {
    status: resStatus,
    json: resJson,
  } as unknown as Response;

  const next = jest.fn() as NextFunction;

  return { req, res, next, resStatus, resJson };
};

describe("🧩 ROLE MIDDLEWARE – authorizeRoles", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 401 if no user on request", async () => {
    const middleware = authorizeRoles("manager", "staff");
    const { req, res, next, resStatus, resJson } = createMockReqRes(null);

    await middleware(req, res, next);

    expect(resStatus).toHaveBeenCalledWith(401);
    expect(resJson).toHaveBeenCalledWith({ message: "Unauthorized" });
    expect(next).not.toHaveBeenCalled();
  });

  it("should allow admin without checking permissions", async () => {
    const middleware = authorizeRoles("manager", "staff");
    const { req, res, next } = createMockReqRes({ id: "u1", role: "admin" });

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(mockPermissionFindOne).not.toHaveBeenCalled();
  });

  it("should allow user if role is in allowedRoles (e.g. manager)", async () => {
    const middleware = authorizeRoles("manager", "staff");
    const { req, res, next } = createMockReqRes({ id: "u2", role: "manager" });

    await middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(mockPermissionFindOne).not.toHaveBeenCalled();
  });

  it("should approve access if permission already approved in DB", async () => {
    const middleware = authorizeRoles("manager"); // staff is NOT allowed directly
    const { req, res, next } = createMockReqRes({
      id: "u3",
      role: "staff",
    });

    mockPermissionFindOne.mockResolvedValue({
      userId: "u3",
      route: req.originalUrl,
      status: "approved",
    });

    await middleware(req, res, next);

    expect(mockPermissionFindOne).toHaveBeenCalledWith({
      userId: "u3",
      route: req.originalUrl,
    });
    expect(next).toHaveBeenCalledTimes(1);
    expect(mockPermissionCreate).not.toHaveBeenCalled();
  });

  it("should create pending permission and return 403 if no existing permission", async () => {
    const middleware = authorizeRoles("manager"); // staff is NOT allowed directly
    const { req, res, next, resStatus, resJson } = createMockReqRes({
      id: "u4",
      role: "staff",
    });

    mockPermissionFindOne.mockResolvedValue(null);
    mockPermissionCreate.mockResolvedValue({
      userId: "u4",
      route: req.originalUrl,
      status: "pending",
    });

    await middleware(req, res, next);

    expect(mockPermissionFindOne).toHaveBeenCalledWith({
      userId: "u4",
      route: req.originalUrl,
    });
    expect(mockPermissionCreate).toHaveBeenCalledWith({
      userId: "u4",
      route: req.originalUrl,
      status: "pending",
    });

    expect(resStatus).toHaveBeenCalledWith(403);
    expect(resJson).toHaveBeenCalledWith({
      message: "Access denied — permission request sent to admin.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should NOT create pending again if permission exists but not approved", async () => {
    const middleware = authorizeRoles("manager");
    const { req, res, next, resStatus, resJson } = createMockReqRes({
      id: "u5",
      role: "staff",
    });

    mockPermissionFindOne.mockResolvedValue({
      userId: "u5",
      route: req.originalUrl,
      status: "pending",
    });

    await middleware(req, res, next);

    expect(mockPermissionFindOne).toHaveBeenCalledWith({
      userId: "u5",
      route: req.originalUrl,
    });
    expect(mockPermissionCreate).not.toHaveBeenCalled();
    expect(resStatus).toHaveBeenCalledWith(403);
    expect(resJson).toHaveBeenCalledWith({
      message: "Access denied — permission request sent to admin.",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
