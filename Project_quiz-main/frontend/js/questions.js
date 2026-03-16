/* ============================================
   QUIZ QUESTIONS DATA
   Replaces: src/data/quizQuestions.ts
   ============================================ */

var LANGUAGES = [
  { id: "c",       name: "C",          icon: "C",   color: "#00599C" },
  { id: "cpp",     name: "C++",        icon: "C+",  color: "#004482" },
  { id: "java",    name: "Java",       icon: "J",   color: "#ED8B00" },
  { id: "python",  name: "Python",     icon: "Py",  color: "#3776AB" },
  { id: "javascript", name: "JavaScript", icon: "JS", color: "#F7DF1E" },
  { id: "htmlcss", name: "HTML & CSS", icon: "</>",  color: "#E34F26" }
];

var QUESTIONS = {
  /* -------- C -------- */
  c: [
    { q: "Which function is the entry point of a C program?", options: ["start()", "main()", "init()", "begin()"], answer: 1 },
    { q: "What does 'printf' belong to in C?", options: ["stdlib.h", "conio.h", "stdio.h", "string.h"], answer: 2 },
    { q: "Which operator is used to access the value at an address in C?", options: ["&", "*", "->", "."], answer: 1 },
    { q: "What is the size of 'int' on most 32-bit systems?", options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"], answer: 2 },
    { q: "Which keyword is used to prevent modification of a variable?", options: ["static", "const", "volatile", "register"], answer: 1 },
    { q: "What does the 'sizeof' operator return?", options: ["Data type", "Memory address", "Size in bytes", "Value"], answer: 2 },
    { q: "Which loop checks the condition after execution?", options: ["for", "while", "do-while", "foreach"], answer: 2 },
    { q: "What is a NULL pointer in C?", options: ["Pointer to 0", "Pointer to nothing", "Uninitialized pointer", "Pointer with value 0"], answer: 3 },
    { q: "Which header file is needed for 'malloc'?", options: ["stdio.h", "stdlib.h", "string.h", "math.h"], answer: 1 },
    { q: "What does 'break' do in a loop?", options: ["Pauses loop", "Exits loop", "Skips iteration", "Restarts loop"], answer: 1 }
  ],

  /* -------- C++ -------- */
  cpp: [
    { q: "Which feature makes C++ different from C?", options: ["Functions", "Pointers", "Classes", "Arrays"], answer: 2 },
    { q: "What is the correct file extension for C++?", options: [".c", ".cpp", ".cp", ".cxx"], answer: 1 },
    { q: "Which keyword is used to define a class in C++?", options: ["struct", "object", "class", "define"], answer: 2 },
    { q: "What is the default access specifier in a C++ class?", options: ["public", "private", "protected", "internal"], answer: 1 },
    { q: "Which operator is used for dynamic memory allocation in C++?", options: ["malloc", "alloc", "new", "create"], answer: 2 },
    { q: "What is function overloading?", options: ["Same name, different params", "Different name, same params", "Same name, same params", "None"], answer: 0 },
    { q: "Which STL container is ordered and unique?", options: ["vector", "list", "set", "deque"], answer: 2 },
    { q: "What does 'virtual' keyword enable?", options: ["Static binding", "Dynamic binding", "No binding", "Early binding"], answer: 1 },
    { q: "What is the purpose of a destructor?", options: ["Create objects", "Initialize members", "Clean up resources", "Copy objects"], answer: 2 },
    { q: "Which symbol is used for scope resolution?", options: [".", "->", "::", ":"], answer: 2 }
  ],

  /* -------- Java -------- */
  java: [
    { q: "Which company originally developed Java?", options: ["Microsoft", "Apple", "Sun Microsystems", "Google"], answer: 2 },
    { q: "What is the parent class of all classes in Java?", options: ["Main", "Base", "Object", "Super"], answer: 2 },
    { q: "Which keyword is used for inheritance in Java?", options: ["inherits", "implements", "extends", "derives"], answer: 2 },
    { q: "What is JVM?", options: ["Java Very Micro", "Java Virtual Machine", "Java Visual Machine", "Java Variable Machine"], answer: 1 },
    { q: "Which method is the entry point of a Java application?", options: ["start()", "run()", "main()", "init()"], answer: 2 },
    { q: "What does 'final' keyword do to a variable?", options: ["Makes it null", "Makes it constant", "Makes it global", "Makes it static"], answer: 1 },
    { q: "Which collection allows duplicate elements?", options: ["Set", "Map", "List", "HashSet"], answer: 2 },
    { q: "What is an interface in Java?", options: ["A class", "An abstract contract", "A variable", "A package"], answer: 1 },
    { q: "Which exception is thrown for array out of bounds?", options: ["IOException", "NullPointerException", "ArrayIndexOutOfBoundsException", "ClassCastException"], answer: 2 },
    { q: "What is garbage collection in Java?", options: ["Manual memory cleanup", "Automatic memory management", "File deletion", "Cache clearing"], answer: 1 }
  ],

  /* -------- Python -------- */
  python: [
    { q: "What is the output of print(type([]))?", options: ["<class 'tuple'>", "<class 'list'>", "<class 'dict'>", "<class 'set'>"], answer: 1 },
    { q: "Which keyword is used to define a function in Python?", options: ["function", "func", "def", "define"], answer: 2 },
    { q: "What does 'len()' function do?", options: ["Returns type", "Returns length", "Returns sum", "Returns max"], answer: 1 },
    { q: "Which data type is immutable in Python?", options: ["List", "Dictionary", "Tuple", "Set"], answer: 2 },
    { q: "What is PEP 8?", options: ["A Python library", "A style guide", "A compiler", "A debugger"], answer: 1 },
    { q: "How do you start a comment in Python?", options: ["//", "/*", "#", "--"], answer: 2 },
    { q: "What does 'pip' stand for?", options: ["Python Install Package", "Pip Installs Packages", "Python Index Program", "Package In Python"], answer: 1 },
    { q: "Which method adds an element to a list?", options: ["add()", "insert()", "append()", "push()"], answer: 2 },
    { q: "What is a dictionary in Python?", options: ["Ordered list", "Key-value pairs", "Set of tuples", "Array"], answer: 1 },
    { q: "What does 'self' refer to in a class?", options: ["The class itself", "The current instance", "The parent class", "A global variable"], answer: 1 }
  ],

  /* -------- JavaScript -------- */
  javascript: [
    { q: "Which company developed JavaScript?", options: ["Microsoft", "Netscape", "Google", "Apple"], answer: 1 },
    { q: "What does 'DOM' stand for?", options: ["Document Object Model", "Data Object Model", "Display Object Management", "Document Oriented Model"], answer: 0 },
    { q: "Which keyword declares a block-scoped variable?", options: ["var", "let", "const", "both let and const"], answer: 3 },
    { q: "What is the result of typeof null?", options: ["null", "undefined", "object", "boolean"], answer: 2 },
    { q: "Which method converts JSON string to object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"], answer: 1 },
    { q: "What is a closure in JavaScript?", options: ["A loop structure", "Function with access to outer scope", "A class method", "An error handler"], answer: 1 },
    { q: "Which event fires when DOM is fully loaded?", options: ["onload", "DOMContentLoaded", "ready", "onstart"], answer: 1 },
    { q: "What does '===' operator check?", options: ["Value only", "Type only", "Value and type", "Reference"], answer: 2 },
    { q: "Which array method creates a new array with filtered elements?", options: ["map()", "reduce()", "filter()", "forEach()"], answer: 2 },
    { q: "What is a Promise in JavaScript?", options: ["A callback", "An async result placeholder", "A variable type", "A loop"], answer: 1 }
  ],

  /* -------- HTML & CSS -------- */
  htmlcss: [
    { q: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"], answer: 0 },
    { q: "Which tag is used for the largest heading?", options: ["<head>", "<h6>", "<h1>", "<header>"], answer: 2 },
    { q: "What does CSS stand for?", options: ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"], answer: 1 },
    { q: "Which property changes text color in CSS?", options: ["text-color", "font-color", "color", "foreground"], answer: 2 },
    { q: "Which HTML attribute specifies an alternate text for an image?", options: ["title", "src", "alt", "name"], answer: 2 },
    { q: "What is the correct CSS syntax for making text bold?", options: ["font-style: bold", "text-weight: bold", "font-weight: bold", "text-style: bold"], answer: 2 },
    { q: "Which CSS property controls the space between elements?", options: ["spacing", "margin", "padding", "gap"], answer: 1 },
    { q: "Which display value makes an element a flex container?", options: ["block", "inline", "flex", "grid"], answer: 2 },
    { q: "What is the purpose of the <meta> tag?", options: ["Styling", "Scripting", "Metadata about the page", "Navigation"], answer: 2 },
    { q: "Which CSS unit is relative to the font-size of the element?", options: ["px", "em", "vh", "%"], answer: 1 }
  ]
};
