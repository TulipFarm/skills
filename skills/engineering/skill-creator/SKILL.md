---
name: skill-creator
description: Create or update a reusable skill when someone asks to save a procedure, turn a successful task into a skill, or teach other agents how to repeat work.
---

# Create a reusable skill

1. Identify the recurring goal, required inputs, permitted operations and observable success condition. Ask only about missing details that change the procedure. Look for an existing accessible skill before creating another.
2. Use the host's skill authoring guide and draft operation when available. Otherwise produce a portable package. Use a short lowercase hyphenated name and a description that states when to use the skill. Write the steps, checks and stop conditions in `SKILL.md`.
3. Separate variable inputs from the procedure. Keep reusable details in `references/` and link each file from the step that needs it. Include `scripts/` only for deterministic local transformations. Document arguments, expected output and failure behavior. Never embed credentials, private examples, past responses or permissions.
4. For an API without a connector, use `integration-forge` to define a read-only procedure. Do not put network access in a script.
5. Walk through a representative request and a near miss. Check the package's links and confirm that missing access stops the procedure. Do not treat a successful example as permission to repeat a side effect.
6. Save privately unless sharing was explicitly requested and authorized. Give the owner the review link or package, its trigger and its actual status. Distinguish a draft from a reviewed and enabled skill.
