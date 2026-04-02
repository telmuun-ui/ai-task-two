import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

type Context = {
  params: Promise<{ id: string }>;
};

type QuizInput = {
  question: string;
  options: string[];
  answer: string;
};

export async function POST(req: NextRequest, { params }: Context) {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Non-user" }, { status: 401 });
  }

  try {
    const { id: articleId } = await params;
    const body = await req.json();
    const { quizzes } = body;

    if (!Array.isArray(quizzes) || quizzes.length === 0) {
      return NextResponse.json({ error: "Quizzes хоосон байна" }, { status: 400 });
    }


const createdQuizzes = await Promise.all(
  quizzes.map((quiz: QuizInput) => {
  
    const cleanAnswer = quiz.answer.trim().toLowerCase();
    const foundIndex = quiz.options.findIndex(
      (opt: string) => opt.trim().toLowerCase() === cleanAnswer
    );

    const finalAnswerValue = foundIndex >= 0 ? foundIndex : 0;

    return prisma.quiz.create({
      data: {
        clerkId,
        articleId,
        question: quiz.question,
        options: quiz.options,
        answer: finalAnswerValue,
      },
    });
  })
);
    return NextResponse.json({ quizzes: createdQuizzes }, { status: 201 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
