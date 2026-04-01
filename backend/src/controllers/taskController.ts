import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getTasks = async (req: any, res: Response) => {
  const { page = 1, limit = 10, search = "", status } = req.query;

  const tasks = await prisma.task.findMany({
    where: {
      userId: req.user.id,
      title: { contains: search },
      ...(status && { completed: status === "completed" }),
    },
    skip: (page - 1) * limit,
    take: Number(limit),
  });

  res.json(tasks);
};

export const createTask = async (req: any, res: Response) => {
  const task = await prisma.task.create({
    data: {
      title: req.body.title,
      userId: req.user.id,
    },
  });

  res.status(201).json(task);
};

export const toggleTask = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  const task = await prisma.task.findUnique({ where: { id } });

  const updated = await prisma.task.update({
    where: { id },
    data: { completed: !task?.completed },
  });

  res.json(updated);
};