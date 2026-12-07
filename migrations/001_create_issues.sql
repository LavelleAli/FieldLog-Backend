--Creates a new table called issues with the following columns:



CREATE TABLE issues (
    item_no integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    title text NOT NULL CHECK (char_length(trim(title)) > 0),
    equipment text NOT NULL CHECK (char_length(trim(equipment)) > 0),
    priority text NOT NULL CHECK (priority IN('low', 'medium', 'high')),
    type text NOT NULL CHECK (type IN ('hydraulic', 'electrical', 'mechanical')),
    status text NOT NULL CHECK (status IN ('open', 'in progress', 'resolved')),
    notes text DEFAULT '' NOT NULL CHECK (char_length(notes) <= 300),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);