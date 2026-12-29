export const codeTemplates: Record<string, string> = {
  cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your code here

    }
};

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    int target;
    cin >> target;

    Solution sol;
    vector<int> result = sol.twoSum(nums, target);

    for (int i = 0; i < result.size(); i++) {
        cout << result[i];
        if (i < result.size() - 1) cout << " ";
    }
    cout << endl;

    return 0;
}`,
  java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here

    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();

        Solution sol = new Solution();
        int[] result = sol.twoSum(nums, target);

        for (int i = 0; i < result.length; i++) {
            System.out.print(result[i]);
            if (i < result.length - 1) System.out.print(" ");
        }
        System.out.println();
    }
}`,
  python3: `class Solution:
    def twoSum(self, nums, target):
        # Write your code here
        pass

if __name__ == "__main__":
    n = int(input())
    nums = list(map(int, input().split()))
    target = int(input())

    sol = Solution()
    result = sol.twoSum(nums, target)

    print(' '.join(map(str, result)))`,
};

export const languageMap: Record<string, string> = {
  cpp: 'cpp17',
  java: 'java',
  python3: 'python3',
};

export const getTemplateForProblem = (problemId: number, language: string): string => {
  // For now, all problems use the same template structure
  // In the future, you can customize templates per problem
  return codeTemplates[language];
};
