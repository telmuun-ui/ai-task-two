import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server"; // Аюулгүй байдлын үүднээс

type Context = {
  params: Promise<{
    articleId: string;
  }>;
};

type QuizInput = {
  question: string;
  options: string[];
  answer: number; // <--- String-ийг Number болгож засав
};

export async function POST(req: NextRequest, { params }: Context) {
  try {
    const { articleId } = await params;
    const { userId: clerkId } = await auth(); // Clerk-ээс шууд авбал найдвартай

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { quizzes } = body;

    if (!Array.isArray(quizzes) || quizzes.length === 0) {
      return NextResponse.json({ error: "Quizzes хоосон байна" }, { status: 400 });
    }

    // 1. Article байгаа эсэхийг шалгах
    const article = await prisma.article.findUnique({
      where: { id: articleId },
    });

    if (!article) {
      return NextResponse.json({ error: "Article олдсонгүй" }, { status: 404 });
    }

    // 2. Олон асуултыг нэг дор үүсгэх (createMany нь илүү хурдан)
    const createdQuizzes = await prisma.quiz.createMany({
      data: quizzes.map((quiz: QuizInput) => ({
        clerkId,
        question: quiz.question,
        options: quiz.options,
        answer: Number(quiz.answer), // Заавал тоо байхыг баталгаажуулах
        articleId,
      })),
    });

    return NextResponse.json({
      message: "Амжилттай хадгаллаа",
      count: createdQuizzes.count
    }, { status: 201 });

  } catch (error) {
    console.error("Quiz API Error:", error);
    return NextResponse.json({ error: "Хадгалахад алдаа гарлаа" }, { status: 500 });
  }
}