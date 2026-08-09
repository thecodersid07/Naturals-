export const branchWhatsAppNumbers = {
  Perumbakkam: '917200011011',
  Sholinganallur: '917358699829',
  'ECR Link Road': '919500092927',
  Nookampalayam: '917200511011',
};

export const getBranchWhatsAppNumber = (branchName = '') => {
  const normalizedBranch = String(branchName).toLowerCase();
  const matchingBranch = Object.keys(branchWhatsAppNumbers).find((branch) => (
    normalizedBranch.includes(branch.toLowerCase())
  ));

  return matchingBranch ? branchWhatsAppNumbers[matchingBranch] : null;
};
