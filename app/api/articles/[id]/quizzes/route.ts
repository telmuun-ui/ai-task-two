import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

type Context = {
  params: Promise<{ id: string }>;
};

type QuizInput = {
  question: string;
  options: string[];
  answer: string; // Generate хийхэд текст ирдэг бол
};

export async function POST(req: NextRequest, { params }: Context) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: articleId } = await params;
    const body = await req.json();
    const { quizzes } = body;

    if (!Array.isArray(quizzes) || quizzes.length === 0) {
      return NextResponse.json({ error: "Quizzes хоосон байна" }, { status: 400 });
    }

   // /api/articles/[id]/quizzes/route.ts дотор

// quizzes.map дотор:
const createdQuizzes = await Promise.all(
  quizzes.map((quiz: QuizInput) => {
    // 1. Текст хариултыг индекс рүү хөрвүүлэх (Apple -> 0)
    const cleanAnswer = quiz.answer.trim().toLowerCase();
    const foundIndex = quiz.options.findIndex(
      (opt: string) => opt.trim().toLowerCase() === cleanAnswer
    );

    // 2. Хэрэв олдохгүй бол 0, олдвол индексийг нь ТОO-гоор хадгалах
    // ЧУХАЛ: .toString() ашиглаж БОЛОХГҮЙ
    const finalAnswerValue = foundIndex >= 0 ? foundIndex : 0;

    return prisma.quiz.create({
      data: {
        clerkId,
        articleId,
        question: quiz.question,
        options: quiz.options,
        answer: finalAnswerValue, // <--- Энд заавал Number байх ёстой
      },
    });
  })
);
    return NextResponse.json({ quizzes: createdQuizzes }, { status: 201 });
  } catch (error) {
    console.error("Quiz Save Error:", error);
    return NextResponse.json({ error: "Failed to save quizzes" }, { status: 500 });
  }
}
