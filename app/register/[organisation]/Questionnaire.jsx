"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  listQuestionaire,
  selectQuestionaireState,
} from "@/store/slices/organisation/listQuestionaireSlice";
import { selectValidateOrgState } from "@/store/slices/organisation/ValidateOrgSlice";
import {
  selectValidateQuestionState,
  validateQuestionaire,
} from "@/store/slices/organisation/validateQuestionSlice";
import { ArrowLeft } from "@phosphor-icons/react";
import { extractApiErrorMessage } from "@/store/utils/apiError";

const getInstituteUuid = (payload) => {
  const candidates = [
    payload?.institute_uuid,
    payload?.instituteUuid,
    payload?.institute?.uuid,
    payload?.institute?.id,
    payload?.data?.institute_uuid,
    payload?.data?.instituteUuid,
    payload?.data?.institute?.uuid,
    payload?.data?.institute?.id,
    payload?.data?.uuid,
    payload?.uuid,
  ];

  const value = candidates.find((candidate) =>
    ["string", "number"].includes(typeof candidate),
  );
  return value == null ? "" : String(value).trim();
};

const getValidationToken = (payload) =>
  String(
    payload?.validation_token ??
      payload?.validationToken ??
      payload?.token ??
      payload?.data?.validation_token ??
      payload?.data?.validationToken ??
      payload?.data?.token ??
      "",
  ).trim();

const getQuestionArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.questions)) return payload.questions;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.items)) return payload.items;
  if (payload?.data != null) return getQuestionArray(payload.data);
  return [];
};

const normalizeQuestions = (payload) =>
  getQuestionArray(payload).map((question, index) => {
    const rawChoices =
      question?.choices ?? question?.options ?? question?.answers ?? [];
    const choices = Array.isArray(rawChoices)
      ? rawChoices.map((choice, choiceIndex) => ({
          value: String(choice?.value ?? choice?.id ?? choice?.name ?? choice),
          label: String(`Option ${choiceIndex + 1}`),
          description:
            (choice?.question_text ?? choice?.description)
              ? String(choice?.question_text ?? choice?.description)
              : undefined,
        }))
      : [];

    return {
      name: String(
        question?.question_id ??
          question?.name ??
          question?.field_name ??
          question?.id ??
          `question_${index + 1}`,
      ),
      required: Boolean(question?.required ?? question?.is_required ?? true),
      prompt: String(`Question ${index + 1}`),
      description: question?.question_text
        ? String(question?.question_text)
        : "",
      choices,
      input:
        choices.length === 0 || question?.input
          ? {
              label: String(
                question?.input?.label ?? question?.label ?? "Your answer",
              ),
              placeholder: String(
                question?.input?.placeholder ?? "Enter your answer",
              ),
            }
          : undefined,
    };
  });

export default function OrganisationQuestionnaire({ onSubmit, onBack }) {
  const dispatch = useAppDispatch();
  const validatedOrganisation = useAppSelector(selectValidateOrgState);
  const questionnaire = useAppSelector(selectQuestionaireState);
  const validation = useAppSelector(selectValidateQuestionState);
  const instituteUuid = getInstituteUuid(validatedOrganisation?.data);
  const validationToken = getValidationToken(validatedOrganisation?.data);
  const items = normalizeQuestions(questionnaire?.data);

  useEffect(() => {
    if (!instituteUuid) return;
    dispatch(listQuestionaire({ institute_uuid: instituteUuid }));
  }, [dispatch, instituteUuid]);

  const handleQuestionnaireSubmit = async (event) => {
    event.preventDefault();

    const answers = items.map(({ name }) => {
      console.log(name, "name");
      const value = new FormData(event.currentTarget).get(name);
      console.log(value, "namssse");
      return {
        question_id: Number(name),
        answer_text: String(value ?? "").trim(),
      };
    });

    try {
      await dispatch(
        validateQuestionaire({
          validation_token: validationToken,
          Val: answers,
        }),
      ).unwrap();
      onSubmit?.();
    } catch (err) {
      console.error(err);
      const error = extractApiErrorMessage(err);

    }
  };

  if (questionnaire?.loading) {
    return <p className="text-sm text-ink-soft">Loading questions...</p>;
  }

  if (questionnaire?.error) {
    return (
      <div role="alert" className="text-sm font-medium text-destructive">
        {questionnaire.error}
      </div>
    );
  }

  if (!items.length) {
    return <p className="text-sm text-ink-soft">No questions are available.</p>;
  }

  return (
    <Questionnaire
      items={items}
      onSubmit={handleQuestionnaireSubmit}
      className="org-questionnaire"
    >
      <QuestionnaireProgress className="org-questionnaire-progress" />
      {items.map((question) => (
        <QuestionnaireItem
          key={question.name}
          name={question.name}
          required={question.required}
          className="org-questionnaire-item"
        >
          <QuestionnaireTitle className="org-questionnaire-title">
            {question.prompt}
          </QuestionnaireTitle>
          <QuestionnaireDescription className="org-questionnaire-description">
            {question.description}
          </QuestionnaireDescription>
          <QuestionnaireChoices className="org-questionnaire-choices mt-0">
            {question.choices.map((choice) => (
              <QuestionnaireChoice
                key={choice.value}
                value={choice.value}
                className="org-questionnaire-choice"
              >
                <span className="font-medium">{choice.label}</span>
                {choice.description ? (
                  <QuestionnaireChoiceDescription className="org-questionnaire-choice-description">
                    {choice.description}
                  </QuestionnaireChoiceDescription>
                ) : null}
              </QuestionnaireChoice>
            ))}
            {question.input ? (
              <QuestionnaireInput
                className="org-questionnaire-input"
                aria-label={question.input.label}
                placeholder={question.input.placeholder}
              />
            ) : null}
          </QuestionnaireChoices>
          <QuestionnaireError className="org-questionnaire-error" />
        </QuestionnaireItem>
      ))}

      
      {validation?.error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {validation.error}
        </p>
      ) : null}

      <QuestionnaireActions className="org-questionnaire-actions">
        <QuestionnairePrevious
          variant="outline"
          className="org-questionnaire-nav"
        >
          Previous
        </QuestionnairePrevious>
        {/* <QuestionnaireSkip  className="org-questionnaire-nav">
          Skip
        </QuestionnaireSkip> */}
        <QuestionnaireNext variant="outline" className="org-questionnaire-nav">
          Next
        </QuestionnaireNext>
        <QuestionnaireSubmit
          variant="outline"
          className="org-questionnaire-nav"
          disabled={validation?.loading}
        >
          {validation?.loading ? "Validating..." : "Continue"}
        </QuestionnaireSubmit>
      </QuestionnaireActions>
      {typeof onBack === "function" ? (
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={onBack}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft transition hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-accent"
        >
          <ArrowLeft size={16} weight="bold" />
          Back to coupon code
        </Button>
      ) : null}

    </Questionnaire>
    
  );
}
