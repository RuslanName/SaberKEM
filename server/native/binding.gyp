{
  'variables': {
    'ref_impl':
        '<(module_root_dir)/../../reference-saber/Reference_Implementation_KEM',
    'ref_sources': [
      '<(ref_impl)/pack_unpack.c',
      '<(ref_impl)/poly.c',
      '<(ref_impl)/fips202.c',
      '<(ref_impl)/verify.c',
      '<(ref_impl)/cbd.c',
      '<(ref_impl)/SABER_indcpa.c',
      '<(ref_impl)/kem.c',
    ],
    'addon_sources': [
      'saber_bridge.cc',
      'rng_os.c',
      '<@(ref_sources)',
    ],
  },
  'targets': [
    {
      'target_name': 'saber_kem_l2',
      'sources': ['<@(addon_sources)'],
      'defines': ['SABER_L=2', 'NAPI_CPP_EXCEPTIONS'],
      'cflags_cc': ['-std=c++17'],
      'cflags!': ['-fno-exceptions'],
      'include_dirs': [
        '<(module_root_dir)/../../node_modules/node-addon-api',
        '<(ref_impl)',
      ],
      'conditions': [
        ['OS=="win"', {
          'msvs_settings': {
            'VCCLCompilerTool': {
              'ExceptionHandling': '1',
              'AdditionalOptions': ['/std:c++17'],
            },
          },
        }],
        ['OS!="win"', {
          'cflags_cc+': ['-fexceptions'],
        }],
        ['OS=="mac"', {
          'xcode_settings': {
            'GCC_ENABLE_CPP_EXCEPTIONS': 'YES',
            'OTHER_CPLUSPLUSFLAGS': ['-std=c++17', '-stdlib=libc++'],
          },
        }],
      ],
    },
    {
      'target_name': 'saber_kem_l3',
      'sources': ['<@(addon_sources)'],
      'defines': ['SABER_L=3', 'NAPI_CPP_EXCEPTIONS'],
      'cflags_cc': ['-std=c++17'],
      'cflags!': ['-fno-exceptions'],
      'include_dirs': [
        '<(module_root_dir)/../../node_modules/node-addon-api',
        '<(ref_impl)',
      ],
      'conditions': [
        ['OS=="win"', {
          'msvs_settings': {
            'VCCLCompilerTool': {
              'ExceptionHandling': '1',
              'AdditionalOptions': ['/std:c++17'],
            },
          },
        }],
        ['OS!="win"', {
          'cflags_cc+': ['-fexceptions'],
        }],
        ['OS=="mac"', {
          'xcode_settings': {
            'GCC_ENABLE_CPP_EXCEPTIONS': 'YES',
            'OTHER_CPLUSPLUSFLAGS': ['-std=c++17', '-stdlib=libc++'],
          },
        }],
      ],
    },
    {
      'target_name': 'saber_kem_l4',
      'sources': ['<@(addon_sources)'],
      'defines': ['SABER_L=4', 'NAPI_CPP_EXCEPTIONS'],
      'cflags_cc': ['-std=c++17'],
      'cflags!': ['-fno-exceptions'],
      'include_dirs': [
        '<(module_root_dir)/../../node_modules/node-addon-api',
        '<(ref_impl)',
      ],
      'conditions': [
        ['OS=="win"', {
          'msvs_settings': {
            'VCCLCompilerTool': {
              'ExceptionHandling': '1',
              'AdditionalOptions': ['/std:c++17'],
            },
          },
        }],
        ['OS!="win"', {
          'cflags_cc+': ['-fexceptions'],
        }],
        ['OS=="mac"', {
          'xcode_settings': {
            'GCC_ENABLE_CPP_EXCEPTIONS': 'YES',
            'OTHER_CPLUSPLUSFLAGS': ['-std=c++17', '-stdlib=libc++'],
          },
        }],
      ],
    },
  ],
}
