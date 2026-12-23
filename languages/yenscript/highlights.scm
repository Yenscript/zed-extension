; Yenscript syntax highlighting.
; Broad identifier capture first; declaration/member-specific captures below win.

(line_comment) @comment
(block_comment) @comment
(string) @string
(interpolated_string) @string
(interpolation_text) @string
(number) @number
(boolean) @boolean
(identifier) @variable
(type_identifier) @type
(primitive_type) @type.builtin
(generic_type name: (type_identifier) @type.builtin)

[
  "using"
  "package"
  "module"
  "as"
  "from"
  "import"
  "var"
  "const"
  "fn"
  "export"
  "return"
  "if"
  "else"
  "while"
  "for"
  "break"
  "continue"
  "switch"
  "record"
  "native"
  "function"
  "object"
  "type"
  "enum"
  "method"
  "property"
  "static"
  "version"
  "requires"
] @keyword

(function_declaration name: (identifier) @function)
(native_function_declaration name: (identifier) @function)
(host_method_declaration name: (identifier) @function.method)
(record_declaration name: (identifier) @type)
(enum_declaration name: (identifier) @type)
(enum_case name: (identifier) @constant)
(native_object_declaration name: (identifier) @type)
(native_type_declaration name: (identifier) @type)
(native_enum_declaration name: (identifier) @type)
(native_enum_declaration case: (identifier) @constant)
(parameter name: (identifier) @variable.parameter)
(field_declaration name: (identifier) @property)
(field_initializer name: (identifier) @property)
(import_name name: (identifier) @variable)
(host_property_declaration name: (identifier) @property)
(host_static_declaration name: (identifier) @property)

(method_call_expression method: (identifier) @function.method)
(member_expression property: (identifier) @property)
(call_expression function: (identifier) @function.call)
(call_expression function: (member_expression property: (identifier) @function.call))

(package_declaration name: (identifier) @namespace)
(using_declaration package: (identifier) @namespace)
(using_declaration alias: (identifier) @namespace)
(from_declaration package: (identifier) @namespace)

(annotation "@" @punctuation.special (identifier) @attribute)
(host_binding "@" @punctuation.special (identifier) @attribute)

[
  "+"
  "-"
  "*"
  "/"
  "%"
  "="
  "+="
  "-="
  "*="
  "/="
  "%="
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "!"
  "++"
  "--"
  "=>"
] @operator

["(" ")" "{" "}"] @punctuation.bracket
["," ";" ":" "."] @punctuation.delimiter
