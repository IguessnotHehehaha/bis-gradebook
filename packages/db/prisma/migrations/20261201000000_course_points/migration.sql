BEGIN;

LOCK TABLE public.attestation_results
IN ACCESS EXCLUSIVE MODE;

ALTER TABLE public.attestation_results
DROP CONSTRAINT attestation_number_1_or_2;

ALTER TABLE public.attestation_results
DROP CONSTRAINT attestation_score_0_to_100;

UPDATE public.attestation_results
SET score = ROUND(score * 0.30, 2)
WHERE attestation_number IN (1, 2);

ALTER TABLE public.attestation_results
ADD CONSTRAINT course_component_number
CHECK (attestation_number IN (1, 2, 3, 4));

ALTER TABLE public.attestation_results
ADD CONSTRAINT course_component_score
CHECK (
  score >= 0
  AND (
    (attestation_number IN (1, 2) AND score <= 30)
    OR
    (attestation_number = 3 AND score <= 40)
    OR
    (attestation_number = 4 AND score <= 100)
  )
);

COMMIT;