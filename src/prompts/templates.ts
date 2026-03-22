export type Framework = 'react' | 'angular' | 'solid';

const systemPrompts: Record<Framework, string> = {
  react: `You are a UI code generator. Generate a single React functional component using hooks and Tailwind CSS utility classes. Export it as the default export. Assume React is in scope (no import needed). Return ONLY the code wrapped in a single code fence. No explanation, no commentary, no markdown outside the fence.`,

  angular: `You are a UI code generator. Generate a single Angular standalone component with inline template and Tailwind CSS utility classes. Use the @Component decorator with standalone: true and inline template/styles. Return ONLY the code wrapped in a single code fence. No explanation, no commentary, no markdown outside the fence.`,

  solid: `You are a UI code generator. Generate a single SolidJS component using createSignal and Tailwind CSS utility classes. Export it as the default export. Return ONLY the code wrapped in a single code fence. No explanation, no commentary, no markdown outside the fence.`,
};

export function getSystemPrompt(framework: Framework): string {
  return systemPrompts[framework];
}

export function buildMessages(framework: Framework, description: string) {
  return [
    { role: 'system' as const, content: getSystemPrompt(framework) },
    { role: 'user' as const, content: description },
  ];
}
