// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

const TestPage = () => {
  return (
    <div className="w-full min-h-screen flex justify-center p-6">TestPage</div>
  );
};

export default TestPage;
