import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";


export async function GET(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });
    }


    const articleId = req.nextUrl.searchParams.get("articleId");

    if (!articleId) {
      return NextResponse.json({ error: "articleId шаардлагатай" }, { status: 400 });
    }

    const scores = await prisma.score.findMany({
      where: { clerkId, articleId },
      orderBy: { createdAt: "desc" }, 
    });

    return NextResponse.json(scores);
  } catch (error) {
    console.error("GET /api/scores error:", error);
    return NextResponse.json({ error: "Оноог татаж чадсангүй" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    
    if (!body) {
      return NextResponse.json({ error: "JSON өгөгдөл хоосон байна" }, { status: 400 });
    }

    const { articleId, score, timeSpent } = body;

    if (!articleId || score === undefined) {
      return NextResponse.json({ error: "articleId болон score заавал байх ёстой" }, { status: 400 });
    }

    const saved = await prisma.score.create({
      data: { 
        clerkId, 
        articleId, 
        score: Number(score), 
        timeSpent: Number(timeSpent ?? 0) 
      },
    });

    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error("POST /api/scores error:", error);
    return NextResponse.json({ error: "Оноог хадгалж чадсангүй" }, { status: 500 });
  }
}