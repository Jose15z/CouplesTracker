-- Question of the day: one answer per person, per relationship, per day.
-- The question text lives in the client catalogue; the index is stored so old
-- answers keep their question if the rotation ever changes.

CREATE TABLE daily_answers (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id     UUID         NOT NULL REFERENCES partners (id) ON DELETE CASCADE,
    author_user_id UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    answer_date    DATE         NOT NULL,
    question_index INTEGER      NOT NULL,
    body           VARCHAR(500) NOT NULL,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT uq_daily_answers UNIQUE (partner_id, author_user_id, answer_date)
);
CREATE INDEX ix_daily_answers_author ON daily_answers (author_user_id, answer_date DESC);
