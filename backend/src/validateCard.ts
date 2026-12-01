const MAX_QUESTION = 200;
const MAX_ANSWER = 500;
const MAX_TOPIC = 40;

export type NewCardInput = {
  question: string;
  answer: string;
  topic: string;
};

// Either an error message for the client, or the cleaned-up data.
type ValidationResult = { error: string } | { data: NewCardInput };

export type UpdateCardInput = NewCardInput & { known: boolean };

type UpdateValidationResult = { error: string } | { data: UpdateCardInput };

// Checks the body of PUT /api/cards/:id.
// Same rules as a new card, plus: `known` is required and must be true or false.
export function validateCardUpdate(body: unknown): UpdateValidationResult {
  // Reuse the checks for question, answer and topic
  const result = validateNewCard(body);
  if ("error" in result) {
    return result;
  }

  // validateNewCard already made sure body is an object
  const { known } = body as Record<string, unknown>;
  if (typeof known !== "boolean") {
    return { error: "Known must be true or false" };
  }

  return { data: { ...result.data, known } };
}

// Checks the body of POST /api/cards.
// `body` is `unknown` because it comes from the client: we trust nothing about it.
export function validateNewCard(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null) {
    return { error: "Request body must be a JSON object" };
  }

  // After the check above we can read fields from it
  const { question, answer, topic } = body as Record<string, unknown>;

  if (typeof question !== "string" || question.trim() === "") {
    return { error: "Question is required" };
  }
  if (question.trim().length > MAX_QUESTION) {
    return { error: `Question must be at most ${MAX_QUESTION} characters` };
  }

  if (typeof answer !== "string" || answer.trim() === "") {
    return { error: "Answer is required" };
  }
  if (answer.trim().length > MAX_ANSWER) {
    return { error: `Answer must be at most ${MAX_ANSWER} characters` };
  }

  // Topic is optional: missing means an empty topic, but a wrong type is an error
  if (topic !== undefined && typeof topic !== "string") {
    return { error: "Topic must be a string" };
  }
  const cleanTopic = (topic ?? "").trim();
  if (cleanTopic.length > MAX_TOPIC) {
    return { error: `Topic must be at most ${MAX_TOPIC} characters` };
  }

  return {
    data: {
      question: question.trim(),
      answer: answer.trim(),
      topic: cleanTopic,
    },
  };
}
