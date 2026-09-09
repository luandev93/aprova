-- Access grants move from module-level (user_modules) to course-level
-- (user_courses): the admin panel is meant to pick, per student, which
-- courses they can access — a module can hold more than one course, and a
-- module-level grant couldn't express "this course but not that one".
CREATE TABLE user_courses (
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, course_id)
);

CREATE INDEX user_courses_course_id_idx ON user_courses (course_id);

-- Backfill: an existing module grant becomes a grant on every published
-- course that module currently contains, so nobody loses access when
-- entitlement checks switch from user_modules to user_courses.
INSERT INTO user_courses (user_id, course_id)
SELECT um.user_id, c.id
FROM user_modules um
JOIN courses c ON c.module_id = um.module_id
WHERE c.is_published = true
ON CONFLICT DO NOTHING;
