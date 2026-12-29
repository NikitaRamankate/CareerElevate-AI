export interface Problem {
  id: number;
  title: string;
  description: string;
  inputs: string[];
  outputs: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const problems: Problem[] = [
  {
    id: 1,
    title: 'Two Sum',
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

Example 2:
Input: nums = [3,2,4], target = 6
Output: [1,2]

Example 3:
Input: nums = [3,3], target = 6
Output: [0,1]`,
    inputs: ['4\n2 7 11 15\n9', '3\n3 2 4\n6', '2\n3 3\n6'],
    outputs: ['0 1', '1 2', '0 1'],
    difficulty: 'Easy',
  },
  {
    id: 2,
    title: 'Add Two Numbers',
    description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

You may assume the two numbers do not contain any leading zero, except the number 0 itself.

Example 1:
Input: l1 = [2,4,3], l2 = [5,6,4]
Output: [7,0,8]
Explanation: 342 + 465 = 807.

Example 2:
Input: l1 = [0], l2 = [0]
Output: [0]

Example 3:
Input: l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]
Output: [8,9,9,9,0,0,0,1]`,
    inputs: ['3\n2 4 3\n3\n5 6 4', '1\n0\n1\n0', '7\n9 9 9 9 9 9 9\n4\n9 9 9 9'],
    outputs: ['7 0 8', '0', '8 9 9 9 0 0 0 1'],
    difficulty: 'Medium',
  },
  {
    id: 3,
    title: 'Longest Substring Without Repeating Characters',
    description: `Given a string s, find the length of the longest substring without repeating characters.

Example 1:
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.

Example 2:
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.

Example 3:
Input: s = "pwwkew"
Output: 3
Explanation: The answer is "wke", with the length of 3.
Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.`,
    inputs: ['abcabcbb', 'bbbbb', 'pwwkew'],
    outputs: ['3', '1', '3'],
    difficulty: 'Medium',
  },
  {
    id: 4,
    title: 'Reverse Integer',
    description: `Given a signed 32-bit integer x, return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-2^31, 2^31 - 1], then return 0.

Assume the environment does not allow you to store 64-bit integers (signed or unsigned).

Example 1:
Input: x = 123
Output: 321

Example 2:
Input: x = -123
Output: -321

Example 3:
Input: x = 120
Output: 21`,
    inputs: ['123', '-123', '120'],
    outputs: ['321', '-321', '21'],
    difficulty: 'Easy',
  },
  {
    id: 5,
    title: 'Palindrome Number',
    description: `Given an integer x, return true if x is a palindrome, and false otherwise.

Example 1:
Input: x = 121
Output: true
Explanation: 121 reads as 121 from left to right and from right to left.

Example 2:
Input: x = -121
Output: false
Explanation: From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome.

Example 3:
Input: x = 10
Output: false
Explanation: Reads 01 from right to left. Therefore it is not a palindrome.`,
    inputs: ['121', '-121', '10'],
    outputs: ['true', 'false', 'false'],
    difficulty: 'Easy',
  },
  {
    id: 6,
    title: 'Container With Most Water',
    description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.

Notice that you may not slant the container.

Example 1:
Input: height = [1,8,6,2,5,4,8,3,7]
Output: 49
Explanation: The above vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water (blue section) the container can contain is 49.

Example 2:
Input: height = [1,1]
Output: 1

Example 3:
Input: height = [4,3,2,1,4]
Output: 16`,
    inputs: ['9\n1 8 6 2 5 4 8 3 7', '2\n1 1', '5\n4 3 2 1 4'],
    outputs: ['49', '1', '16'],
    difficulty: 'Medium',
  },
];
