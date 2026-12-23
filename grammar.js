module.exports = grammar({
  name: "yenscript",

  extras: ($) => [/\s/, $.line_comment, $.block_comment],

  word: $ => $.identifier,

  conflicts: $ => [
    [$.unary_expression, $.update_expression],
    [$.switch_statement, $.switch_expression],
  ],

  rules: {
    source_file: $ => repeat($._top_level),

    _top_level: $ =>
      choice(
        $.using_declaration,
        $.from_declaration,
        $.package_declaration,
        $.version_declaration,
        $.requires_declaration,
        $.annotation_statement,
        $.record_declaration,
        $.enum_declaration,
        $.function_declaration,
        $.native_declaration,
        $.statement
      ),

    using_declaration: $ =>
      seq(
        "using",
        choice("package", "module"),
        field("package", choice($.identifier, $.string)),
        optional(seq("as", field("alias", $.identifier))),
        ";"
      ),

    from_declaration: $ =>
      seq(
        "from",
        field("package", $.identifier),
        "import",
        choice("*", commaSep1($.import_name)),
        ";"
      ),

    import_name: $ => field("name", $.identifier),

    package_declaration: $ =>
      seq("package", field("name", $.identifier), ";"),

    version_declaration: $ => seq("version", $.string, ";"),

    requires_declaration: $ =>
      seq("requires", $.string, "version", $.string, ";"),

    annotation_statement: $ => seq($.annotation, ";"),

    annotation: $ => seq("@", $.identifier),

    host_binding: $ => seq("@", $.identifier, repeat($.string)),

    record_declaration: $ =>
      seq(
        "record",
        field("name", $.identifier),
        "{",
        repeat(seq($.field_declaration, ";")),
        "}"
      ),

    field_declaration: $ =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    enum_declaration: $ =>
      seq(
        "enum",
        field("name", $.identifier),
        "{",
        optional(
          seq(
            $.enum_case,
            repeat(seq(choice(";", ","), $.enum_case)),
            optional(choice(";", ","))
          )
        ),
        "}"
      ),

    enum_case: $ => field("name", $.identifier),

    function_declaration: $ =>
      seq(
        optional("export"),
        "fn",
        field("name", $.identifier),
        $.parameter_list,
        optional(seq(":", $._type)),
        $.block
      ),

    parameter_list: $ => seq("(", commaSep($.parameter), ")"),

    parameter: $ =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    native_declaration: $ =>
      seq(
        "native",
        choice(
          $.native_function_declaration,
          $.native_object_declaration,
          $.native_type_declaration,
          $.native_enum_declaration
        )
      ),

    native_function_declaration: $ =>
      seq(
        "function",
        field("name", $.identifier),
        $.parameter_list,
        ":",
        field("type", $._type),
        repeat($.host_binding),
        ";"
      ),

    native_object_declaration: $ =>
      seq(
        "object",
        field("name", $.identifier),
        "{",
        repeat($.host_member),
        "}"
      ),

    native_type_declaration: $ =>
      seq(
        "type",
        field("name", $.identifier),
        repeat($.annotation),
        "{",
        repeat($.host_member),
        "}"
      ),

    native_enum_declaration: $ =>
      seq(
        "enum",
        field("name", $.identifier),
        "{",
        repeat(seq(field("case", $.identifier), ";")),
        "}"
      ),

    host_member: $ =>
      choice(
        $.host_method_declaration,
        $.host_property_declaration,
        $.host_static_declaration
      ),

    host_method_declaration: $ =>
      seq(
        "method",
        field("name", $.identifier),
        $.parameter_list,
        ":",
        field("type", $._type),
        repeat($.host_binding),
        ";"
      ),

    host_property_declaration: $ =>
      seq(
        "property",
        field("name", $.identifier),
        ":",
        field("type", $._type),
        repeat($.host_binding),
        ";"
      ),

    host_static_declaration: $ =>
      seq(
        "static",
        field("name", $.identifier),
        ":",
        field("type", $._type),
        repeat($.host_binding),
        ";"
      ),

    block: $ => seq("{", repeat(choice($.statement, ";")), "}"),

    statement: $ =>
      choice(
        $.block,
        $.if_statement,
        $.while_statement,
        $.for_statement,
        $.switch_statement,
        $.return_statement,
        $.break_statement,
        $.continue_statement,
        $.variable_declaration,
        $.constant_declaration,
        $.assignment_statement,
        $.update_statement,
        $.expression_statement
      ),

    if_statement: $ =>
      seq(
        "if",
        "(",
        $.expression,
        ")",
        $.block,
        optional(seq("else", choice($.block, $.if_statement)))
      ),

    while_statement: $ =>
      seq("while", "(", $.expression, ")", $.block),

    for_statement: $ =>
      choice(
        seq(
          "for",
          "(",
          "const",
          field("item", $.identifier),
          ":",
          field("type", $._type),
          "in",
          field("collection", $.expression),
          ")",
          $.block
        ),
        seq(
          "for",
          "(",
          optional($._for_initializer),
          ";",
          optional($.expression),
          ";",
          optional($._for_step),
          ")",
          $.block
        )
      ),

    _for_initializer: $ =>
      choice($._variable_initializer, $._assignment_core, $.expression),

    _for_step: $ => choice($._assignment_core, $.expression),

    switch_statement: $ =>
      seq(
        "switch",
        "(",
        $.expression,
        ")",
        "{",
        repeat($.switch_block_arm),
        "}"
      ),

    switch_block_arm: $ =>
      seq(choice("else", commaSep1($.expression)), "=>", $.block),

    return_statement: $ =>
      seq("return", optional($.expression), ";"),

    break_statement: $ => seq("break", ";"),

    continue_statement: $ => seq("continue", ";"),

    variable_declaration: $ => seq($._variable_initializer, ";"),

    constant_declaration: $ => seq($._constant_initializer, ";"),

    _variable_initializer: $ =>
      seq(
        "var",
        field("name", $.identifier),
        ":",
        field("type", $._type),
        "=",
        $.expression
      ),

    _constant_initializer: $ =>
      seq(
        "const",
        field("name", $.identifier),
        ":",
        field("type", $._type),
        "=",
        $.expression
      ),

    assignment_statement: $ => seq($._assignment_core, ";"),

    _assignment_core: $ =>
      seq(
        $.expression,
        choice("=", "+=", "-=", "*=", "/=", "%="),
        $.expression
      ),

    update_statement: $ =>
      seq(choice("++", "--"), $.expression, ";"),

    expression_statement: $ => seq($.expression, ";"),

    _type: $ =>
      choice(
        $.primitive_type,
        $.table_type,
        $.generic_type,
        alias("void", $.primitive_type),
        $.named_type
      ),

    primitive_type: $ =>
      choice("int", "bool", "float", "string"),

    table_type: $ => seq("table", "<", $._type, ">"),

    generic_type: $ =>
      seq(
        field(
          "name",
          alias(choice("map", "set", "option", "result"), $.type_identifier)
        ),
        "<",
        commaSep1($._type),
        ">"
      ),

    named_type: $ =>
      seq(
        alias($.identifier, $.type_identifier),
        optional(seq(".", alias($.identifier, $.type_identifier)))
      ),

    expression: $ =>
      choice(
        $.identifier,
        $.number,
        $.string,
        $.interpolated_string,
        $.boolean,
        $.parenthesized_expression,
        $.call_expression,
        $.method_call_expression,
        $.member_expression,
        $.unary_expression,
        $.update_expression,
        $.binary_expression,
        $.if_expression,
        $.switch_expression,
        $.table_literal,
        $.record_literal
      ),

    parenthesized_expression: $ => seq("(", $.expression, ")"),

    call_expression: $ =>
      seq(
        field("function", choice($.identifier, $.member_expression)),
        field("arguments", $.argument_list)
      ),

    method_call_expression: $ =>
      seq(
        field("receiver", $.expression),
        ":",
        field("method", $.identifier),
        field("arguments", $.argument_list)
      ),

    member_expression: $ =>
      prec(8, seq(field("receiver", $.expression), ".", field("property", $.identifier))),

    argument_list: $ => seq("(", commaSep($.expression), ")"),

    unary_expression: $ =>
      prec(7, seq(choice("!", "-"), field("operand", $.expression))),

    update_expression: $ =>
      prec.left(7, choice(
        seq(choice("++", "--"), field("operand", $.expression)),
        seq(field("operand", $.expression), choice("++", "--"))
      )),

    binary_expression: $ => {
      const table = [
        ["||"],
        ["&&"],
        ["==", "!="],
        ["<", ">", "<=", ">="],
        ["+", "-"],
        ["*", "/", "%"],
      ];
      return choice(
        ...table.map((operators, index) =>
          prec.left(
            index + 1,
            seq(
              field("left", $.expression),
              field(
                "operator",
                operators.length === 1 ? operators[0] : choice(...operators)
              ),
              field("right", $.expression)
            )
          )
        )
      );
    },

    if_expression: $ =>
      prec.right(
        seq(
          "if",
          "(",
          $.expression,
          ")",
          field("then", $.expression),
          "else",
          field("otherwise", $.expression)
        )
      ),

    switch_expression: $ =>
      seq(
        "switch",
        "(",
        $.expression,
        ")",
        "{",
        commaSepTrailing($.switch_expression_arm),
        "}"
      ),

    switch_expression_arm: $ =>
      seq(choice("else", commaSep1($.expression)), "=>", $.expression),

    table_literal: $ =>
      prec(
        1,
        seq("{", optional(seq($.expression, repeat(seq(",", $.expression)))), "}")
      ),

    record_literal: $ =>
      seq(
        field("name", alias($.identifier, $.type_identifier)),
        "{",
        optional(seq($.field_initializer, repeat(seq(",", $.field_initializer)))),
        "}"
      ),

    field_initializer: $ =>
      seq(field("name", $.identifier), ":", field("value", $.expression)),

    line_comment: $ => token(seq("//", /.*/)),

    block_comment: $ => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),

    interpolated_string: $ =>
      seq(
        '$"',
        repeat(choice($.interpolation_text, $.interpolation_hole)),
        '"'
      ),

    interpolation_text: $ =>
      token.immediate(/([^{"\\\n\r]|\\.|\{\{|\}\})+/),

    interpolation_hole: $ => seq("{", $.expression, "}"),

    identifier: $ =>
      /[A-Za-z_\u0080-\uFFFF][A-Za-z0-9_\u0080-\uFFFF]*/,

    number: $ =>
      token(/\d+(\.\d+)?([eE][+-]?\d+)?/),

    string: $ => token(/"(?:[^"\\\n\r]|\\.)*"/),

    boolean: $ => choice("true", "false"),
  },
});

function commaSep(rule) {
  return optional(commaSep1(rule));
}

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

function commaSepTrailing(rule) {
  return seq(optional(seq(rule, repeat(seq(",", rule)))), optional(","));
}
